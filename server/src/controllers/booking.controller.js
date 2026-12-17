import mongoose from 'mongoose';
import Booking from '../models/booking.model.js';
import Car from '../models/car.model.js';

import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';



export const createBooking = async (req, res, next) => {
    try {
        const {
            car: carId,
            tripType,
            pickupLocation,
            dropLocation,
            startDate,
            endDate,
            totalKm,
            phone
        } = req.body;

        // 1. Find selected car
        const car = await Car.findOne({
            _id: carId,
            isDeleted: false
        });

        if (!car) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Car not found'
            );
        }

        // 2. Check car availability
        if (!car.isAvailable) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Car is currently unavailable'
            );
        }

        // 3. Get price according to trip type
        const pricePerKm =
            tripType === 'one-way'
                ? car.pricing.oneWayPerKm
                : car.pricing.roundTripPerKm;

        if (typeof pricePerKm !== 'number') {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Pricing not available for this trip type'
            );
        }

        // 4. Calculate total price on backend
        const totalPrice = Number(
            (Number(totalKm) * pricePerKm).toFixed(2)
        );

        // 5. Check overlapping active bookings
        const overlappingBooking = await Booking.findOne({
            car: carId,
            status: { $in: ['pending', 'confirmed'] },
            startDate: { $lt: new Date(endDate) },
            endDate: { $gt: new Date(startDate) }
        });

        if (overlappingBooking) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Car is already booked for the selected dates'
            );
        }

        // 6. Create booking
        const booking = await Booking.create({
            user: req.user.id,
            car: carId,
            tripType,
            pickupLocation,
            dropLocation,
            startDate,
            endDate,
            totalKm: Number(totalKm),
            pricePerKm,
            totalPrice,
            phone,
            status: 'pending'
        });

        // 7. Send response
        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Booking request created successfully',
            booking
        );

    } catch (error) {
        next(error);
    }
};
