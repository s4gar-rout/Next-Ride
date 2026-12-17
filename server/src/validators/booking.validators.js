
import { body } from 'express-validator';

export const createBookingValidator = [
    body('car')
        .isMongoId()
        .withMessage('Invalid car ID'),

    body('tripType')
        .isIn(['one-way', 'round-trip'])
        .withMessage('Invalid trip type'),

    body('pickupLocation')
        .trim()
        .notEmpty()
        .withMessage('Pickup location is required'),

    body('dropLocation')
        .trim()
        .notEmpty()
        .withMessage('Drop location is required'),

    body('startDate')
        .isISO8601()
        .withMessage('Valid start date is required'),

    body('endDate')
        .isISO8601()
        .withMessage('Valid end date is required')
        .custom((endDate, { req }) => {
            if (new Date(endDate) <= new Date(req.body.startDate)) {
                throw new Error('End date must be after start date');
            }
            return true;
        }),

    body('totalKm')
        .isFloat({ min: 1 })
        .withMessage('Total distance must be at least 1 KM'),

    body('phone')
        .trim()
        .isMobilePhone('en-IN')
        .withMessage('Enter a valid Indian mobile number')
];



export const updateBookingStatusValidator = [
    body('status')
        .isIn(['confirmed', 'rejected', 'completed'])
        .withMessage('Invalid booking status')
];
