
import { body } from 'express-validator';

export const createTourPackageValidator = [
    body('packageName')
        .trim()
        .notEmpty()
        .withMessage('Package name is required'),

    body('destination')
        .trim()
        .notEmpty()
        .withMessage('Destination is required'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required'),

    body('duration')
        .trim()
        .notEmpty()
        .withMessage('Duration is required'),

    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a valid non-negative number')
];
