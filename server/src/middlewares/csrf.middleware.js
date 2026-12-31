import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { isAllowedOrigin, normalizeOrigin } from '../utils/origin.js';

const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

export const csrfProtection = (req, res, next) => {
    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = normalizeOrigin(req.get('Origin'));
    const csrfHeader = req.get('X-CSRF-Protection');

    if (!isAllowedOrigin(origin)) {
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