import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export const errorMiddleware = (error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    let statusCode = error.statusCode || error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    let message = error.message || 'Internal Server Error';
    let errors = null;

    // Invalid JSON body
    if (error instanceof SyntaxError && error.type === 'entity.parse.failed') {
        statusCode = HTTP_STATUS.BAD_REQUEST;
        message = 'Invalid request format.';
        errors = null;
    }

    // MongoDB duplicate key error
    else if (error.code === 11000) {
        statusCode = HTTP_STATUS.CONFLICT;

        const field = Object.keys(error.keyValue || {})[0];
        const friendlyFieldMap = {
            email: 'An account with this email already exists.',
            phone: 'An account with this phone number already exists.',
        };

        message = friendlyFieldMap[field] || 'This record already exists.';
    }

    // Mongoose validation error
    else if (error instanceof mongoose.Error.ValidationError) {
        statusCode = HTTP_STATUS.BAD_REQUEST;

        message = 'Please check the provided details.';

        errors = Object.values(error.errors).map(item => ({
            field: item.path,
            message: item.message
        }));
    }

    // Mongoose invalid ObjectId
    else if (error instanceof mongoose.Error.CastError) {
        statusCode = HTTP_STATUS.BAD_REQUEST;
        message = 'Invalid identifier or parameter provided.';
    }

    // JWT errors
    else if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError
    ) {
        statusCode = HTTP_STATUS.UNAUTHORIZED;
        message = 'Your session is invalid or has expired. Please sign in again.';
    }

    // Do not expose internal server errors
    if (statusCode >= 500) {
        message = 'Something went wrong. Please try again.';
        errors = null;

        logger.error('Unhandled server error', {
            name: error.name,
            message: error.message,
            path: req.originalUrl,
            method: req.method,
            statusCode,
            ...(process.env.NODE_ENV !== 'production' ? { stack: error.stack } : {}),
        });
    }

    return sendError(
        res,
        statusCode,
        message,
        errors
    );
};