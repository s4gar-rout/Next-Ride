
import { sendEmail } from '../services/email.service.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import User from '../models/user.model.js';

export const testEmail = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('email');

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'User not found'
            );
        }

        const result = await sendEmail({
            to: user.email,
            subject: 'NEXTRIDES Email Integration Test',
            htmlContent: `
        <h2>Welcome to NEXTRIDES!</h2>
        <p>Your Brevo email integration is working successfully.</p>
      `,
            textContent: 'NEXTRIDES Brevo email integration is working.',
        });

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Test email sent successfully',
            result
        );
    } catch (error) {
        next(error);
    }
};