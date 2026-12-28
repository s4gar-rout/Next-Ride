
import { body } from 'express-validator';

const getBookingType = (req) => req.body?.bookingType || 'direct';

export const createBookingValidator = [
    body('bookingType')
        .optional()
        .isIn(['direct', 'local-package', 'tour-package'])
        .withMessage('Invalid booking type'),

    body('car')
        .isMongoId()
        .withMessage('Invalid car ID'),

    body('localPackage')
        .if((_val, { req }) => getBookingType(req) === 'local-package')
        .isMongoId()
        .withMessage('Invalid local package ID'),

    body('tourPackage')
        .if((_val, { req }) => getBookingType(req) === 'tour-package')
        .isMongoId()
        .withMessage('Invalid tour package ID'),

    body('tripType')
        .if((_val, { req }) => getBookingType(req) === 'direct')
        .isIn(['one-way', 'round-trip'])
        .withMessage('Invalid trip type'),

    body('pickupLocation')
        .trim()
        .notEmpty()
        .withMessage('Pickup location is required'),

    body('dropLocation')
        .if((_val, { req }) => getBookingType(req) === 'direct')
        .trim()
        .notEmpty()
        .withMessage('Drop location is required')
        .custom((dropLocation, { req }) => {
            const pickup = String(req.body.pickupLocation || '').trim().toLowerCase();
            if (pickup && dropLocation.trim().toLowerCase() === pickup) {
                throw new Error('Pickup and drop locations cannot be the same');
            }
            return true;
        }),

    body('startDate')
        .isISO8601()
        .withMessage('Valid start date is required')
        .custom((startDate) => {
            const start = new Date(startDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (start < today) {
                throw new Error('Start date cannot be in the past');
            }
            return true;
        }),

    body('endDate')
        .if((_val, { req }) => getBookingType(req) === 'direct')
        .isISO8601()
        .withMessage('Valid end date is required')
        .custom((endDate, { req }) => {
            if (new Date(endDate) <= new Date(req.body.startDate)) {
                throw new Error('End date must be after start date');
            }
            return true;
        }),

    body('totalKm')
        .if((_val, { req }) => getBookingType(req) === 'direct')
        .isFloat({ min: 1 })
        .withMessage('Total distance must be at least 1 KM'),

    body('phone')
        .trim()
        .isMobilePhone('en-IN')
        .withMessage('Enter a valid Indian mobile number'),

    body('specialInstructions')
        .optional({ values: 'falsy' })
        .isString()
        .withMessage('Special instructions must be text')
        .trim()
        .isLength({ max: 500 })
        .withMessage('Special instructions cannot exceed 500 characters')
];



export const updateBookingStatusValidator = [
    body('status')
        .isIn(['confirmed', 'rejected', 'cancelled', 'completed'])
        .withMessage('Invalid booking status'),

    body('finalAgreedFare')
        .optional({ values: 'null' })
        .isFloat({ min: 0 })
        .withMessage('Final agreed fare must be a valid non-negative number')
];
