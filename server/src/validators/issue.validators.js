import { body } from 'express-validator';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../models/issue.model.js';

export const createIssueValidator = [
    body('category')
        .trim()
        .isIn(ISSUE_CATEGORIES)
        .withMessage('Please select a valid issue category.'),

    body('subject')
        .trim()
        .isLength({ min: 3, max: 150 })
        .withMessage('Subject must be 3 to 150 characters.'),

    body('description')
        .trim()
        .isLength({ min: 10, max: 3000 })
        .withMessage('Description must be 10 to 3000 characters.'),

    body('bookingId')
        .optional({ values: 'falsy' })
        .isMongoId()
        .withMessage('Invalid booking reference.'),

    body('customerName')
        .if((_val, { req }) => !req.user)
        .trim()
        .isLength({ min: 2, max: 80 })
        .withMessage('Full name must be 2 to 80 characters.'),

    body('customerEmail')
        .if((_val, { req }) => !req.user)
        .trim()
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),

    body('customerPhone')
        .if((_val, { req }) => !req.user)
        .trim()
        .matches(/^\+?[\d\s-]{8,15}$/)
        .withMessage('Please enter a valid phone number.'),
];

export const updateIssueAdminValidator = [
    body('status')
        .optional()
        .isIn(ISSUE_STATUSES)
        .withMessage('Invalid issue status.'),

    body('adminNotes')
        .optional({ values: 'null' })
        .isString()
        .trim()
        .isLength({ max: 2000 })
        .withMessage('Admin notes cannot exceed 2000 characters.'),

    body('customerUpdateMessage')
        .optional({ values: 'falsy' })
        .isString()
        .trim()
        .isLength({ min: 2, max: 1500 })
        .withMessage('Customer update must be 2 to 1500 characters.'),
];
