import { configs } from '../config/env.js';

export const normalizeOrigin = (origin) =>
    typeof origin === 'string' ? origin.trim().replace(/\/+$/, '') : '';

const allowedOrigins = configs.CLIENT_URLS.split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

const LOCAL_DEV_ORIGIN_REGEX =
    /^http:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}):5173$/;

export const isAllowedOrigin = (origin) => {
    const normalized = normalizeOrigin(origin);
    if (!normalized) return false;
    if (allowedOrigins.includes(normalized)) return true;
    if (configs.NODE_ENV !== 'production' && LOCAL_DEV_ORIGIN_REGEX.test(normalized)) {
        return true;
    }
    return false;
};
