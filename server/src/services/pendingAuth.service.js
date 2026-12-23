
import bcrypt from "bcryptjs";
import redisClient from "../config/redis.js";

const PENDING_AUTH_EXPIRY = 300; // 5 minutes

// Store pending registration data
export const storePendingRegistration = async ({
    name,
    email,
    password,
    phone
}) => {
    const normalizedEmail = email.toLowerCase();

    // Hash password before storing it in Redis
    const passwordHash = await bcrypt.hash(password, 12);

    const pendingData = {
        name,
        email: normalizedEmail,
        passwordHash,
        phone
    };

    const key = `pending:registration:${normalizedEmail}`;

    await redisClient.set(
        key,
        JSON.stringify(pendingData),
        {
            ex: PENDING_AUTH_EXPIRY
        }
    );

    return true;
};

// Retrieve pending registration data
export const getPendingRegistration = async (email) => {
    const normalizedEmail = email.toLowerCase();

    const key = `pending:registration:${normalizedEmail}`;

    const pendingData = await redisClient.get(key);

    if (!pendingData) {
        return null;
    }

    return typeof pendingData === "string"
        ? JSON.parse(pendingData)
        : pendingData;
};

// Delete pending registration data
export const deletePendingRegistration = async (email) => {
    const normalizedEmail = email.toLowerCase();

    const key = `pending:registration:${normalizedEmail}`;

    await redisClient.del(key);
};
