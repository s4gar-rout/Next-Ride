
import { body, param } from 'express-validator';

export const createLocalPackageValidator = [
    body('car').notEmpty().withMessage('Car ID is required')
        .isMongoId().withMessage('Invalid car ID'),

    body('packageName').trim().notEmpty()
        .withMessage('Package name is required'),

    body('durationHours').isInt({ min: 1 })
        .withMessage('Duration must be at least 1 hour'),

    body('includedKm').isFloat({ min: 1 })
        .withMessage('Included KM must be at least 1'),

    body('basePrice').isFloat({ min: 0 })
        .withMessage('Base price cannot be negative'),

    body('extraKmRate').isFloat({ min: 0 })
        .withMessage('Extra KM rate cannot be negative'),

    body('extraHourRate').isFloat({ min: 0 })
        .withMessage('Extra hour rate cannot be negative')
];

export const updateLocalPackageValidator = [
    body('car').optional().isMongoId()
        .withMessage('Invalid car ID'),

    body('packageName').optional().trim().notEmpty()
        .withMessage('Package name cannot be empty'),

    body('durationHours').optional().isInt({ min: 1 })
        .withMessage('Duration must be at least 1 hour'),

    body('includedKm').optional().isFloat({ min: 1 })
        .withMessage('Included KM must be at least 1'),

    body('basePrice').optional().isFloat({ min: 0 })
        .withMessage('Base price cannot be negative'),

    body('extraKmRate').optional().isFloat({ min: 0 })
        .withMessage('Extra KM rate cannot be negative'),

    body('extraHourRate').optional().isFloat({ min: 0 })
        .withMessage('Extra hour rate cannot be negative'),

    body('isActive').optional().isBoolean()
        .withMessage('isActive must be a boolean')
];

export const localPackageIdValidator = [
    param('id').isMongoId().withMessage('Invalid package ID')
];




