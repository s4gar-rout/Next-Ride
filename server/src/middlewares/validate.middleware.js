
import { validationResult } from 'express-validator';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';

export const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return sendResponse(
            res,
            HTTP_STATUS.BAD_REQUEST,
            'Validation failed',
            errors.array(),
            false
        );
    }

    next();
};
