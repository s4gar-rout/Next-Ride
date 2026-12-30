import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVariables = [
    'PORT',
    'NODE_ENV',
    'MONGO_URI',
    'CLIENT_URLS',
    'JWT_SECRET',
    'ACCESS_TOKEN_SECRET',
    'REFRESH_TOKEN_SECRET',
    'ACCESS_TOKEN_EXPIRE_IN',
    'REFRESH_TOKEN_EXPIRE_IN',
    'IMAGEKIT_PUBLIC_KEY',
    'IMAGEKIT_PRIVATE_KEY',
    'IMAGEKIT_URL_ENDPOINT',
    'BREVO_API_KEY',
    'BREVO_EMAIL',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
    'OTP_HASH_SECRET',
];

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]?.trim()) {
        throw new Error(
            `${variable} is not defined in environment variables`
        );
    }
}

export const configs = {
    PORT: process.env.PORT,
    HOST: process.env.HOST?.trim() || '',
    NODE_ENV: process.env.NODE_ENV,

    MONGO_URI: process.env.MONGO_URI,
    CLIENT_URLS: process.env.CLIENT_URLS,

    JWT_SECRET: process.env.JWT_SECRET,
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,

    ACCESS_TOKEN_EXPIRE_IN: process.env.ACCESS_TOKEN_EXPIRE_IN,
    REFRESH_TOKEN_EXPIRE_IN: process.env.REFRESH_TOKEN_EXPIRE_IN,

    IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY,
    IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,
    IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT,

    BREVO_API_KEY: process.env.BREVO_API_KEY?.trim(),
    BREVO_EMAIL: process.env.BREVO_EMAIL?.trim(),
    BREVO_SENDER_EMAIL: process.env.BREVO_SENDER_EMAIL?.trim() || process.env.BREVO_EMAIL?.trim(),
    BREVO_SENDER_NAME: process.env.BREVO_SENDER_NAME?.trim() || 'NEXTRIDES',
    ADMIN_NOTIFICATION_EMAIL: process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || '',
    SUPPORT_EMAIL: process.env.SUPPORT_EMAIL?.trim() || '',
    SUPPORT_PHONE: process.env.SUPPORT_PHONE?.trim() || '',


    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,

    OTP_HASH_SECRET: process.env.OTP_HASH_SECRET,
};