
import redisClient from "../config/redis.js";

const OTP_EXPIRY = 300;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN = 60;

const normalizeEmail = (email) => email.toLowerCase().trim();

const getOTPKey = (email) =>
    `otp:password-reset:${normalizeEmail(email)}`;

const getAttemptsKey = (email) =>
    `otp:password-reset:attempts:${normalizeEmail(email)}`;

const getCooldownKey = (email) =>
    `otp:password-reset:resend:${normalizeEmail(email)}`;

// Store password reset OTP hash
export const storePasswordResetOTP = async (email, otpHash) => {
    await redisClient.set(getOTPKey(email), otpHash, {
        ex: OTP_EXPIRY
    });
};

// Get password reset OTP hash
export const getPasswordResetOTP = async (email) => {
    return await redisClient.get(getOTPKey(email));
};

// Atomically increment incorrect attempts
export const incrementPasswordResetAttempts = async (email) => {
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
        [getAttemptsKey(email)],
        [MAX_ATTEMPTS, OTP_EXPIRY]
    );

    return Number(result);
};

// Atomically verify and consume OTP
export const consumePasswordResetOTP = async (email, submittedHash) => {
    const script = `
        local storedHash = redis.call('GET', KEYS[1])

        if not storedHash or storedHash ~= ARGV[1] then
            return 0
        end

        redis.call('DEL', KEYS[1])
        redis.call('DEL', KEYS[2])

        return 1
    `;

    const result = await redisClient.eval(
        script,
        [getOTPKey(email), getAttemptsKey(email)],
        [submittedHash]
    );

    return Number(result) === 1;
};

// Acquire resend cooldown
export const startPasswordResetCooldown = async (email) => {
    const result = await redisClient.set(
        getCooldownKey(email),
        "1",
        {
            ex: RESEND_COOLDOWN,
            nx: true
        }
    );

    return result === "OK";
};

// Delete cooldown
export const clearPasswordResetCooldown = async (email) => {
    await redisClient.del(getCooldownKey(email));
};

// Delete password reset OTP and attempts
export const deletePasswordResetOTP = async (email) => {
    await redisClient.del(
        getOTPKey(email),
        getAttemptsKey(email)
    );
};


export const resetPasswordResetAttempts = async (email) => {
    await redisClient.del(getAttemptsKey(email));
};
export { MAX_ATTEMPTS };
