
import redisClient from "../config/redis.js";

const OTP_EXPIRY = 300; // 5 minutes
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN = 60; // 60 seconds

// Store hashed OTP in Redis
export const storeOTP = async (email, otpHash) => {
    const key = `otp:registration:${email.toLowerCase()}`;

    await redisClient.set(key, otpHash, {
        ex: OTP_EXPIRY
    });
};

// Get stored OTP hash
export const getOTP = async (email) => {
    const key = `otp:registration:${email.toLowerCase()}`;

    return await redisClient.get(key);
};

// Increment incorrect OTP attempts
export const incrementOTPAttempts = async (email) => {
    const key = `otp:attempts:${email.toLowerCase()}`;

    const attempts = await redisClient.incr(key);

    if (attempts === 1) {
        await redisClient.expire(key, OTP_EXPIRY);
    }

    return attempts;
};

// Get current OTP attempts
export const getOTPAttempts = async (email) => {
    const key = `otp:attempts:${email.toLowerCase()}`;

    return Number(await redisClient.get(key) || 0);
};

// Check whether OTP can be resent
export const canResendOTP = async (email) => {
    const key = `otp:resend:${email.toLowerCase()}`;

    const exists = await redisClient.exists(key);

    return !exists;
};

// Start resend cooldown
export const startResendCooldown = async (email) => {
    const key = `otp:resend:${email.toLowerCase()}`;

    await redisClient.set(key, "1", {
        ex: RESEND_COOLDOWN
    });
};

// Delete OTP-related Redis keys
export const deleteOTP = async (email) => {
    const normalizedEmail = email.toLowerCase();

    await redisClient.del(
        `otp:registration:${normalizedEmail}`,
        `otp:attempts:${normalizedEmail}`,
        `otp:resend:${normalizedEmail}`
    );
};

export { MAX_ATTEMPTS };
