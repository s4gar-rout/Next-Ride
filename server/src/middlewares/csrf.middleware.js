import { configs } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

const normalizeOrigin = (origin) =>
    typeof origin === 'string' ? origin.trim().replace(/\/+$/, '') : '';

const allowedOrigins = configs.CLIENT_URLS
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

export const csrfProtection = (req, res, next) => {
    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = normalizeOrigin(req.get('Origin'));
    const csrfHeader = req.get('X-CSRF-Protection');

    if (!origin || !allowedOrigins.includes(origin)) {
        logger.warn('CSRF rejected invalid origin', {
            path: req.originalUrl,
            method: req.method,
        });
        return sendError(
            res,
            HTTP_STATUS.FORBIDDEN,
            'Invalid request origin'
        );
    }

    if (csrfHeader !== '1') {
        logger.warn('CSRF header validation failed', {
            path: req.originalUrl,
            method: req.method,
        });
        return sendError(
            res,
            HTTP_STATUS.FORBIDDEN,
            'CSRF protection validation failed'
        );
    }

    next();
};