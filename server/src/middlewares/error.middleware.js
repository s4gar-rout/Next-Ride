import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';

export const errorMiddleware = (error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    let statusCode = error.statusCode || error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    let message = error.message || 'Internal Server Error';
    let errors = null;

    // MongoDB duplicate key error
    if (error.code === 11000) {
        statusCode = HTTP_STATUS.CONFLICT;

        const field = Object.keys(error.keyValue || {})[0];

        message = field
            ? `${field} already exists`
            : 'Duplicate value already exists';
    }

    // Mongoose validation error
    else if (error instanceof mongoose.Error.ValidationError) {
        statusCode = HTTP_STATUS.BAD_REQUEST;

        message = 'Database validation failed';

        errors = Object.values(error.errors).map(item => ({
            field: item.path,
            message: item.message
        }));
    }

    // Mongoose invalid ObjectId
    else if (error instanceof mongoose.Error.CastError) {
        statusCode = HTTP_STATUS.BAD_REQUEST;
        message = `Invalid value for ${error.path}`;
    }

    // JWT errors
    else if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError
    ) {
        statusCode = HTTP_STATUS.UNAUTHORIZED;
        message = 'Invalid or expired authentication token';
    }

    // Do not expose internal server errors
    if (statusCode >= 500) {
        message = 'Internal Server Error';
        errors = null;

        console.error('Server Error:', {
            message: error.message,
            path: req.originalUrl,
            method: req.method
        });
    }

    return sendError(
        res,
        statusCode,
        message,
        errors
    );
};