import jwt from 'jsonwebtoken';
import { configs } from '../config/env.js';
import { sendError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';


export const verifyToken = (req,res, next) => {
    try {

        const token = req.cookies.accessToken;
        if (!token) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Access token not found'
            );
        }

        const decoded = jwt.verify(token, configs.JWT_SECRET);
        req.user = decoded;
        next();

    } catch (error) {
        return sendError(
            res,
            HTTP_STATUS.UNAUTHORIZED,
            'Invalid or expired access token'
        );
    }
}