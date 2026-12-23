
import bcrypt from "bcryptjs";
import redisClient from "../config/redis.js";

const PENDING_AUTH_EXPIRY = 300;

const normalizeEmail = (email) => email.toLowerCase().trim();

const getPendingRegistrationKey = (email) =>
    `pending:registration:${normalizeEmail(email)}`;

// Store pending registration
export const storePendingRegistration = async ({
    name,
    email,
    password,
    phone
}) => {
    const normalizedEmail = normalizeEmail(email);
    const passwordHash = await bcrypt.hash(password, 12);

    const pendingData = {
        name,
        email: normalizedEmail,
        passwordHash,
        phone
    };

    await redisClient.set(
        getPendingRegistrationKey(normalizedEmail),
        JSON.stringify(pendingData),
        { ex: PENDING_AUTH_EXPIRY }
    );

    return true;
};

// Get pending registration
export const getPendingRegistration = async (email) => {
    const pendingData = await redisClient.get(
        getPendingRegistrationKey(email)
    );

    if (!pendingData) return null;

    return typeof pendingData === "string"
        ? JSON.parse(pendingData)
        : pendingData;
};

// Refresh pending registration expiry
export const refreshPendingRegistrationTTL = async (email) => {
    return await redisClient.expire(
        getPendingRegistrationKey(email),
        PENDING_AUTH_EXPIRY
    );
};

// Delete pending registration
export const deletePendingRegistration = async (email) => {
    await redisClient.del(getPendingRegistrationKey(email));
};
