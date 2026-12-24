import { configs } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';

const allowedOrigins = configs.CLIENT_URL
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

export const csrfProtection = (req, res, next) => {
    if (safeMethods.includes(req.method)) {
        return next();
    }


    const origin = req.get('Origin');
const csrfHeader = req.get('X-CSRF-Protection');

console.log('Request Origin:', origin);
console.log('Allowed Origins:', allowedOrigins);
console.log('CSRF Header:', csrfHeader);

    if (!origin || !allowedOrigins.includes(origin)) {
        return sendError(
            res,
            HTTP_STATUS.FORBIDDEN,
            'Invalid request origin'
        );
    }

    if (csrfHeader !== '1') {
        return sendError(
            res,
            HTTP_STATUS.FORBIDDEN,
            'CSRF protection validation failed'
        );
    }

    next();
};