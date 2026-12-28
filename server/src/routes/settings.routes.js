import { Router } from 'express';
import BusinessSettings from '../models/businessSettings.model.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';
import { configs } from '../config/env.js';

const router = Router();
const PHONE_REGEX = /^\+?[\d\s-]{8,20}$/;

router.get('/contact', async (req, res, next) => {
    try {
        const doc = await BusinessSettings.findOne({ key: 'primary' }).lean();
        const bookingPhone = doc?.bookingPhone || configs.SUPPORT_PHONE || '';
        const supportEmail = configs.SUPPORT_EMAIL || configs.ADMIN_NOTIFICATION_EMAIL || '';
        return sendResponse(res, HTTP_STATUS.OK, 'Business contact fetched', {
            bookingPhone,
            supportEmail,
        });
    } catch (error) {
        next(error);
    }
});

router.put(
    '/contact',
    verifyToken,
    authorizeRoles('admin'),
    async (req, res, next) => {
        try {
            const rawPhone = typeof req.body?.bookingPhone === 'string' ? req.body.bookingPhone.trim() : '';
            if (!rawPhone || !PHONE_REGEX.test(rawPhone)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Please enter a valid business phone number.'
                );
            }

            const updated = await BusinessSettings.findOneAndUpdate(
                { key: 'primary' },
                { $set: { bookingPhone: rawPhone } },
                { returnDocument: 'after', upsert: true, runValidators: true }
            ).lean();

            return sendResponse(res, HTTP_STATUS.OK, 'Business contact updated', {
                bookingPhone: updated.bookingPhone,
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
