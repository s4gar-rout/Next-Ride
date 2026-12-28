import { sendEmail } from '../services/email.service.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { configs } from '../config/env.js';
import User from '../models/user.model.js';

const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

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

export const submitContactEnquiry = async (req, res, next) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        let recipient =
            configs.ADMIN_NOTIFICATION_EMAIL || configs.SUPPORT_EMAIL || '';

        if (!recipient) {
            const admin = await User.findOne({ role: 'admin' })
                .select('email')
                .lean();
            recipient = admin?.email || '';
        }

        if (!recipient) {
            return sendError(
                res,
                HTTP_STATUS.SERVICE_UNAVAILABLE,
                'Contact enquiry service is temporarily unavailable. Please reach out by phone.'
            );
        }

        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safePhone = escapeHtml(phone);
        const safeSubject = escapeHtml(subject);
        const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

        await sendEmail({
            to: recipient,
            subject: `Website Enquiry: ${String(subject).trim()} – NEXTRIDES`,
            htmlContent: `
                <h2>New Website Enquiry – NEXTRIDES</h2>
                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Phone:</strong> ${safePhone}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>
                <hr />
                <p>${safeMessage}</p>
            `,
            textContent: [
                'New Website Enquiry – NEXTRIDES',
                `Name: ${name}`,
                `Email: ${email}`,
                `Phone: ${phone}`,
                `Subject: ${subject}`,
                '',
                message,
            ].join('\n'),
        });

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Thank you! Your enquiry has been sent to our team.'
        );
    } catch (error) {
        next(error);
    }
};
