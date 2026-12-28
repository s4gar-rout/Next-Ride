import express from 'express';
import { body } from 'express-validator';
import { rateLimit } from 'express-rate-limit';
import { submitContactEnquiry, testEmail } from '../controllers/email.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = express.Router();

const contactRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many enquiries submitted. Please try again later.',
        errors: null,
    },
});

const contactValidator = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 80 })
        .withMessage('Full name must be 2 to 80 characters.'),
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),
    body('phone')
        .trim()
        .matches(/^\+?[\d\s-]{8,15}$/)
        .withMessage('Please enter a valid phone number.'),
    body('subject')
        .trim()
        .isLength({ min: 3, max: 120 })
        .withMessage('Subject must be 3 to 120 characters.'),
    body('message')
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Message must be 10 to 2000 characters.'),
];

router.post('/test', verifyToken, testEmail);

router.post(
    '/contact',
    contactRateLimit,
    contactValidator,
    validate,
    submitContactEnquiry
);

export default router;
