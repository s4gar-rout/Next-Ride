import { validationResult } from 'express-validator';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';

export const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formattedErrors = errors.array().map(error => ({
            field: error.path,
            message: error.msg
        }));

        return sendError(
            res,
            HTTP_STATUS.BAD_REQUEST,
            'Validation failed',
            formattedErrors
        );
    }

    next();
};