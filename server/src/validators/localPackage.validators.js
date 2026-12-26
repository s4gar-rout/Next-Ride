
import { body, param } from 'express-validator';

// Validate availableCars JSON field
const validateAvailableCars = (value) => {
    let cars;

    try {
        cars = typeof value === 'string' ? JSON.parse(value) : value;
    } catch {
        throw new Error('availableCars must contain valid JSON');
    }

    if (!Array.isArray(cars) || cars.length === 0) {
        throw new Error('At least one car must be assigned');
    }

    const carIds = [];

    for (const item of cars) {
        if (!item.car || !/^[0-9a-fA-F]{24}$/.test(item.car)) {
            throw new Error('Every car must have a valid car ID');
        }

        if (
            item.packagePrice === undefined ||
            item.packagePrice === null ||
            !Number.isFinite(Number(item.packagePrice)) ||
            Number(item.packagePrice) < 0
        ) {
            throw new Error('Every car must have a valid package price');
        }

        carIds.push(item.car.toLowerCase());
    }

    if (new Set(carIds).size !== carIds.length) {
        throw new Error('Duplicate cars are not allowed');
    }

    return true;
};

// CREATE LOCAL PACKAGE VALIDATION
export const createLocalPackageValidator = [
    body('availableCars')
        .notEmpty()
        .withMessage('Available cars are required')
        .bail()
        .custom(validateAvailableCars),

    body('packageName')
        .trim()
        .notEmpty()
        .withMessage('Package name is required')
        .isLength({ max: 100 })
        .withMessage('Package name cannot exceed 100 characters'),

    body('durationHours')
        .notEmpty()
        .withMessage('Duration is required')
        .bail()
        .isInt({ min: 1 })
        .withMessage('Duration must be at least 1 hour'),

    body('includedKm')
        .notEmpty()
        .withMessage('Included KM is required')
        .bail()
        .isFloat({ min: 1 })
        .withMessage('Included KM must be at least 1'),

    body('extraKmRate')
        .notEmpty()
        .withMessage('Extra KM rate is required')
        .bail()
        .isFloat({ min: 0 })
        .withMessage('Extra KM rate cannot be negative'),

    body('extraHourRate')
        .notEmpty()
        .withMessage('Extra hour rate is required')
        .bail()
        .isFloat({ min: 0 })
        .withMessage('Extra hour rate cannot be negative')
];


// UPDATE LOCAL PACKAGE VALIDATION
export const updateLocalPackageValidator = [
    param('id')
        .isMongoId()
        .withMessage('Invalid package ID'),

    body('availableCars')
        .optional()
        .custom(validateAvailableCars),

    body('packageName')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Package name cannot be empty')
        .isLength({ max: 100 })
        .withMessage('Package name cannot exceed 100 characters'),

    body('durationHours')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Duration must be at least 1 hour'),

    body('includedKm')
        .optional()
        .isFloat({ min: 1 })
        .withMessage('Included KM must be at least 1'),

    body('extraKmRate')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Extra KM rate cannot be negative'),

    body('extraHourRate')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Extra hour rate cannot be negative'),

    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean')
];


// LOCAL PACKAGE ID VALIDATION
export const localPackageIdValidator = [
    param('id')
        .isMongoId()
        .withMessage('Invalid package ID')
];
