import { body, param } from 'express-validator';
import { REVIEW_STATUSES, REVIEW_TAGS } from '../models/review.model.js';

export const createReviewValidator = [
    body('bookingId')
        .notEmpty()
        .withMessage('Booking reference is required.')
        .bail()
        .isMongoId()
        .withMessage('Invalid booking reference.'),

    body('rating')
        .notEmpty()
        .withMessage('Rating is required.')
        .bail()
        .isInt({ min: 1, max: 5 })
        .withMessage('Rating must be an integer between 1 and 5.')
        .toInt(),

    body('tags')
        .optional()
        .isArray({ max: REVIEW_TAGS.length })
        .withMessage('Invalid experience tags format.'),

    body('tags.*')
        .optional()
        .isString()
        .trim()
        .isIn(REVIEW_TAGS)
        .withMessage('Invalid experience tag selected.'),

    body('comment')
        .optional({ values: 'falsy' })
        .isString()
        .withMessage('Review text must be a string.')
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Review cannot exceed 1000 characters.'),
];

export const moderateReviewValidator = [
    param('id')
        .isMongoId()
        .withMessage('Invalid review ID.'),

    body('status')
        .notEmpty()
        .withMessage('Moderation status is required.')
        .bail()
        .isIn(REVIEW_STATUSES)
        .withMessage('Status must be pending, approved, or rejected.'),
];
