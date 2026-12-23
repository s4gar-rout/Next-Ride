
import redisClient from "../config/redis.js";

const OTP_EXPIRY = 300;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN = 60;

// Normalize email for Redis keys
const normalizeEmail = (email) => email.toLowerCase().trim();

// Store hashed OTP
export const storeOTP = async (email, otpHash) => {
    const key = `otp:registration:${normalizeEmail(email)}`;

    await redisClient.set(key, otpHash, {
        ex: OTP_EXPIRY
    });
};

// Get stored OTP hash
export const getOTP = async (email) => {
    const key = `otp:registration:${normalizeEmail(email)}`;

    return await redisClient.get(key);
};

// Atomically increment incorrect attempts and set expiry
export const incrementOTPAttempts = async (email) => {
    const key = `otp:attempts:${normalizeEmail(email)}`;

    const script = `
        local attempts = tonumber(redis.call('GET', KEYS[1]) or '0')
        local maxAttempts = tonumber(ARGV[1])

        if attempts >= maxAttempts then
            return -1
        end

        attempts = redis.call('INCR', KEYS[1])

        if attempts == 1 then
            redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
        end

        return attempts
    `;

    const result = await redisClient.eval(
        script,
        [key],
        [MAX_ATTEMPTS, OTP_EXPIRY]
    );

    return Number(result);
};

// Get current attempts
export const getOTPAttempts = async (email) => {
    const key = `otp:attempts:${normalizeEmail(email)}`;

    return Number(await redisClient.get(key) || 0);
};

// Reset attempts after resending OTP
export const resetOTPAttempts = async (email) => {
    const key = `otp:attempts:${normalizeEmail(email)}`;

    await redisClient.del(key);
};

// Release resend cooldown if operation fails
export const clearResendCooldown = async (email) => {
    const key = `otp:resend:${normalizeEmail(email)}`;

    await redisClient.del(key);
};

// Atomically acquire resend cooldown
export const startResendCooldown = async (email) => {
    const key = `otp:resend:${normalizeEmail(email)}`;

    const result = await redisClient.set(key, "1", {
        ex: RESEND_COOLDOWN,
        nx: true
    });

    return result === "OK";
};

// Check resend cooldown
export const canResendOTP = async (email) => {
    const key = `otp:resend:${normalizeEmail(email)}`;

    const exists = await redisClient.exists(key);

    return !exists;
};

// Delete only OTP code
export const deleteOTPCode = async (email) => {
    const key = `otp:registration:${normalizeEmail(email)}`;

    await redisClient.del(key);
};

// Delete all OTP-related keys
export const deleteOTP = async (email) => {
    const normalizedEmail = normalizeEmail(email);

    await redisClient.del(
        `otp:registration:${normalizedEmail}`,
        `otp:attempts:${normalizedEmail}`,
        `otp:resend:${normalizedEmail}`
    );
};

export { MAX_ATTEMPTS };
