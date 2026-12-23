
import { body } from 'express-validator';

export const createCarValidator = [
    body('brand')
        .trim()
        .notEmpty()
        .withMessage('Car brand is required'),

    body('model')
        .trim()
        .notEmpty()
        .withMessage('Car model is required'),

    body('category')
        .isIn(['SUV', 'Sedan', 'Hatchback', 'MUV', 'Luxury'])
        .withMessage('Invalid car category'),

    body('registrationNumber')
        .trim()
        .notEmpty()
        .withMessage('Registration number is required'),

    body('fuelType')
        .isIn(['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'])
        .withMessage('Invalid fuel type'),

    body('transmission')
        .optional()
        .isIn(['Manual', 'Automatic'])
        .withMessage('Invalid transmission type'),

    body('seatingCapacity')
        .isInt({ min: 1 })
        .withMessage('Seating capacity must be at least 1'),

    body('pricing.oneWayPerKm')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('One-way price must be a positive number'),

    body('pricing.roundTripPerKm')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Round-trip price must be a positive number')
];


export const updateCarValidator = [
    body('brand').optional().trim().notEmpty()
        .withMessage('Car brand cannot be empty'),

    body('model').optional().trim().notEmpty()
        .withMessage('Car model cannot be empty'),

    body('category').optional()
        .isIn(['SUV', 'Sedan', 'Hatchback', 'MUV', 'Luxury'])
        .withMessage('Invalid car category'),

    body('registrationNumber').optional().trim().notEmpty()
        .withMessage('Registration number cannot be empty'),

    body('fuelType').optional()
        .isIn(['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'])
        .withMessage('Invalid fuel type'),

    body('transmission').optional()
        .isIn(['Manual', 'Automatic'])
        .withMessage('Invalid transmission type'),

    body('seatingCapacity').optional()
        .isInt({ min: 1 })
        .withMessage('Seating capacity must be at least 1'),

    body('pricing.oneWayPerKm').optional()
        .isFloat({ min: 0 })
        .withMessage('One-way price must be a non-negative number'),

    body('pricing.roundTripPerKm').optional()
        .isFloat({ min: 0 })
        .withMessage('Round-trip price must be a non-negative number'),

    body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('Availability must be true or false')    
];