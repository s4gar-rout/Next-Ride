import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');
const clientRoot = path.resolve(serverRoot, '..', 'Client');

// Provide minimal env vars before importing modules that load config/env.js
process.env.PORT ??= '5000';
process.env.NODE_ENV ??= 'test';
process.env.MONGO_URI ??= 'mongodb://127.0.0.1:27017/nextrides_test';
process.env.CLIENT_URLS ??= 'http://localhost:5173';
process.env.JWT_SECRET ??= 'test-jwt-secret';
process.env.ACCESS_TOKEN_SECRET ??= 'test-access-secret';
process.env.REFRESH_TOKEN_SECRET ??= 'test-refresh-secret';
process.env.ACCESS_TOKEN_EXPIRE_IN ??= '15m';
process.env.REFRESH_TOKEN_EXPIRE_IN ??= '7d';
process.env.IMAGEKIT_PUBLIC_KEY ??= 'test-ik-public';
process.env.IMAGEKIT_PRIVATE_KEY ??= 'test-ik-private';
process.env.IMAGEKIT_URL_ENDPOINT ??= 'https://ik.imagekit.io/test';
process.env.BREVO_API_KEY ??= '  xkeysib-test-key  ';
process.env.BREVO_EMAIL ??= 'noreply@nextrides.in';
process.env.UPSTASH_REDIS_REST_URL ??= 'https://test.upstash.io';
process.env.UPSTASH_REDIS_REST_TOKEN ??= 'test-redis-token';
process.env.OTP_HASH_SECRET ??= 'test-otp-secret';

const { sendEmail } = await import('../src/services/email.service.js');

test('Vite proxy targets explicit IPv4 127.0.0.1:5000 to prevent localhost ECONNREFUSED', () => {
    const viteConfigPath = path.join(clientRoot, 'vite.config.js');
    const viteConfig = fs.readFileSync(viteConfigPath, 'utf8');

    assert.match(viteConfig, /target:\s*["']http:\/\/127\.0\.0\.1:5000["']/);
    assert.doesNotMatch(viteConfig, /target:\s*["']http:\/\/localhost:5000["']/);
});

test('Server binds to 127.0.0.1 in non-production and uses returnDocument: after instead of deprecated new: true', () => {
    const serverSource = fs.readFileSync(path.join(serverRoot, 'server.js'), 'utf8');
    assert.match(serverSource, /127\.0\.0\.1/);
    assert.match(serverSource, /app\.listen\(\s*configs\.PORT\s*,\s*host/);

    const srcFiles = [];
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                walk(fullPath);
            } else if (entry.name.endsWith('.js')) {
                srcFiles.push(fullPath);
            }
        }
    };
    walk(path.join(serverRoot, 'src'));

    for (const file of srcFiles) {
        const content = fs.readFileSync(file, 'utf8');
        assert.doesNotMatch(
            content,
            /\bnew\s*:\s*true\b/,
            `Deprecated Mongoose "new: true" option found in ${file}`
        );
    }
});

test('sendEmail logs structured error safely without leaking secrets on Brevo 401', async () => {
    const originalFetch = globalThis.fetch;
    const originalConsoleError = console.error;
    const originalConsoleInfo = console.info;

    const errorLogs = [];
    let capturedHeaders = null;

    console.info = () => {};
    console.error = (...args) => {
        errorLogs.push(args);
    };

    globalThis.fetch = async (_url, options) => {
        capturedHeaders = options.headers;
        return new Response(
            JSON.stringify({
                message: 'We have detected you are using an unrecognised IP address',
                code: 'unauthorized',
            }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
    };

    try {
        await assert.rejects(
            () =>
                sendEmail({
                    to: 'sensitive-user@example.com',
                    subject: 'Verify Your Email – NEXTRIDES',
                    htmlContent: '<p>OTP: 123456</p>',
                    textContent: 'OTP: 123456',
                }),
            (err) => {
                assert.equal(err.statusCode, 503);
                assert.equal(
                    err.message,
                    'Unable to send email at the moment. Please try again shortly.'
                );
                return true;
            }
        );

        assert.equal(capturedHeaders['api-key'], 'xkeysib-test-key');

        const serializedLogs = JSON.stringify(errorLogs);
        assert.match(serializedLogs, /"status":401/);
        assert.match(serializedLogs, /"code":"unauthorized"/);
        assert.doesNotMatch(serializedLogs, /xkeysib-test-key/);
        assert.doesNotMatch(serializedLogs, /sensitive-user@example\.com/);
        assert.doesNotMatch(serializedLogs, /123456/);
    } finally {
        globalThis.fetch = originalFetch;
        console.error = originalConsoleError;
        console.info = originalConsoleInfo;
    }
});

test('registerUser cleans up Redis state and never leaves partial records when email delivery fails', () => {
    const controllerSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'controllers', 'registration.controller.js'),
        'utf8'
    );

    // Ensure User.save() only happens in verifyRegistrationOTP, never in registerUser
    const registerSection = controllerSource.slice(
        controllerSource.indexOf('export const registerUser'),
        controllerSource.indexOf('export const resendRegistrationOTP')
    );

    assert.doesNotMatch(registerSection, /new\s+User\s*\(/);
    assert.doesNotMatch(registerSection, /User\.create\s*\(/);
    assert.match(registerSection, /await\s+deleteOTP\(normalizedEmail\)/);
    assert.match(registerSection, /await\s+deletePendingRegistration\(normalizedEmail\)/);
    assert.match(registerSection, /await\s+clearResendCooldown\(normalizedEmail\)/);
});
