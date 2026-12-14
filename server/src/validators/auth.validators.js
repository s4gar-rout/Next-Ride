import { body } from 'express-validator';

export const registerValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('Enter a valid email'),

    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters'),

    body('phone')
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Enter a valid phone number')
];


export const loginValidator = [
    body('phone')
        .trim()
        .notEmpty()
        .withMessage('Phone number is required')
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Please enter a valid phone number'),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
];




export const changePasswordValidator = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),

    body('newPassword')
        .isLength({ min: 8 })
        .withMessage('New password must be at least 8 characters')
];


export const updateProfileValidator = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be 2 to 50 characters'),

    body('email')
        .optional()
        .trim()
        .isEmail()
        .withMessage('Enter a valid email')
        .normalizeEmail(),

    body('phone')
        .optional()
        .trim()
        .matches(/^[6-9]\d{9}$/)
        .withMessage('Enter a valid Indian phone number')
];
