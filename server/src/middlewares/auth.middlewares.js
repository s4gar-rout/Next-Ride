import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

import { configs } from '../config/env.js';
import { sendError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';

export const verifyToken = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken;

        if (!token) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Access token not found'
            );
        }

        let decoded;

        try {
            decoded = jwt.verify(token, configs.JWT_SECRET);
        } catch (error) {
            if (
                error.name === 'JsonWebTokenError' ||
                error.name === 'TokenExpiredError' ||
                error.name === 'NotBeforeError'
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid or expired access token'
                );
            }

            throw error;
        }

      const user = await User.findById(decoded.id)
    .select('+tokenVersion _id role isActive');

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'User account not found'
            );
        }

        if (!user.isActive) {
            return sendError(
                res,
                HTTP_STATUS.FORBIDDEN,
                'Your account is inactive'
            );
        }

        if (decoded.tokenVersion !== (user.tokenVersion ?? 0)) {
    return sendError(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'Session expired. Please login again.'
    );
}

        req.user = {
            id: user._id.toString(),
            role: user.role
        };

        next();

    } catch (error) {
        next(error);
    }
};

export const optionalVerifyToken = async (req, _res, next) => {
    try {
        const token = req.cookies?.accessToken;
        if (!token) {
            req.user = null;
            return next();
        }

        let decoded;
        try {
            decoded = jwt.verify(token, configs.JWT_SECRET);
        } catch {
            req.user = null;
            return next();
        }

        const user = await User.findById(decoded.id)
            .select('+tokenVersion _id role isActive');

        if (
            !user ||
            !user.isActive ||
            decoded.tokenVersion !== (user.tokenVersion ?? 0)
        ) {
            req.user = null;
            return next();
        }

        req.user = {
            id: user._id.toString(),
            role: user.role,
        };

        return next();
    } catch {
        req.user = null;
        return next();
    }
};