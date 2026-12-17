
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendError } from '../utils/ApiError.js';

export const parseTourPackageFields = (req, res, next) => {
    try {
        const jsonFields = [
            'duration',
            'itinerary',
            'inclusions',
            'exclusions',
            'termsAndConditions'
        ];

        for (const field of jsonFields) {
            if (req.body[field] === undefined || req.body[field] === '') {
                continue;
            }

            if (typeof req.body[field] === 'string') {
                req.body[field] = JSON.parse(req.body[field]);
            }
        }

        next();
    } catch (error) {
        return sendError(
            res,
            HTTP_STATUS.BAD_REQUEST,
            'Invalid JSON format in package details'
        );
    }
};
