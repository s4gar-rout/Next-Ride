
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';

export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        // Check authentication
        if (!req.user) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Authentication required'
            );
        }

        // Check user role
        if (!allowedRoles.includes(req.user.role)) {
            return sendError(
                res,
                HTTP_STATUS.FORBIDDEN,
                'You are not authorized to access this resource'
            );
        }

        next();
    };
};
