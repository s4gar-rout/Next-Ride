import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');
const clientRoot = path.resolve(serverRoot, '..', 'Client');

test('Email routes expose rate-limited and validated POST /contact enquiry endpoint', () => {
    const routeSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'routes', 'email.routes.js'),
        'utf8'
    );
    assert.match(routeSource, /router\.post\(\s*['"]\/contact['"]/);
    assert.match(routeSource, /contactRateLimit/);
    assert.match(routeSource, /contactValidator/);

    const controllerSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'controllers', 'email.controller.js'),
        'utf8'
    );
    assert.match(controllerSource, /export const submitContactEnquiry/);
    assert.match(controllerSource, /escapeHtml/);
});

test('Settings contact endpoint returns bookingPhone and supportEmail', () => {
    const settingsSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'routes', 'settings.routes.js'),
        'utf8'
    );
    assert.match(settingsSource, /bookingPhone/);
    assert.match(settingsSource, /supportEmail/);
});

test('Frontend registers /about, /faqs, /contact, and /terms-and-conditions without /privacy-policy', () => {
    const appSource = fs.readFileSync(path.join(clientRoot, 'src', 'App.jsx'), 'utf8');
    assert.match(appSource, /path="\/about"/);
    assert.match(appSource, /path="\/faqs"/);
    assert.match(appSource, /path="\/contact"/);
    assert.match(appSource, /path="\/terms-and-conditions"/);
    assert.doesNotMatch(appSource, /path="\/privacy-policy"/);

    for (const file of [
        'About.jsx',
        'Faqs.jsx',
        'Contact.jsx',
        'TermsAndConditions.jsx',
    ]) {
        assert.equal(
            fs.existsSync(path.join(clientRoot, 'src', 'features', 'info', 'pages', file)),
            true,
            `Missing page ${file}`
        );
    }
});
