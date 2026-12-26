
import { body } from 'express-validator';

// Registration validation
export const registerValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .bail()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be 2 to 50 characters'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('Enter a valid email')
        .normalizeEmail(),

body('password')
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .bail()
    .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Password cannot exceed 72 bytes'),

    body('phone')
        .trim()
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Enter a valid Indian phone number')
];

// Verify OTP validation
export const verifyOTPValidator = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Enter a valid email')
        .normalizeEmail(),

    body('otp')
        .trim()
        .matches(/^\d{6}$/)
        .withMessage('OTP must be exactly 6 digits')
];

// Resend OTP validation
export const resendOTPValidator = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Enter a valid email')
        .normalizeEmail()
];

// Login validation
// Login validation
export const loginValidator = [
    body('identifier')
        .trim()
        .notEmpty()
        .withMessage('Email or phone number is required')
        .bail()
        .custom((value) => {
            const isPhone = /^[6-9]\d{9}$/.test(value);

            const isEmail =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

            if (!isPhone && !isEmail) {
                throw new Error('Enter a valid email or Indian phone number');
            }

            return true;
        })
        .bail()
        .customSanitizer((value) =>
            value.includes('@') ? value.toLowerCase() : value
        ),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
];
// Change password validation
export const changePasswordValidator = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),

    body('newPassword')
        .notEmpty()
        .withMessage('New password is required')
        .bail()
        .isLength({ min: 8 })
        .withMessage('New password must be at least 8 characters')
        .bail()
        .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
        .withMessage('Password cannot exceed 72 bytes')
];

// Update profile validation

// Update profile validation
export const updateProfileValidator = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be 2 to 50 characters'),

    body('email')
        .not()
        .exists()
        .withMessage('Email cannot be updated through profile'),

    body('phone')
        .optional()
        .trim()
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Enter a valid Indian phone number')
];




export const forgotPasswordValidator = [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email")
        .normalizeEmail()
];

export const resetPasswordValidator = [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email")
        .normalizeEmail(),

    body("otp")
        .trim()
        .matches(/^\d{6}$/)
        .withMessage("OTP must be exactly 6 digits"),

    body("newPassword")
        .notEmpty()
        .withMessage("New password is required")
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters")
        .bail()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
        .withMessage("Password cannot exceed 72 bytes")
];
