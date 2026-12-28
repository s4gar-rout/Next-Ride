import mongoose from 'mongoose';
import Booking from '../models/booking.model.js';
import Car from '../models/car.model.js';

import { calculateAuthoritativePricing } from '../services/pricing.service.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

import {
    notifyNewBooking,
    notifyBookingConfirmed,
    notifyBookingRejected,
    notifyBookingCompleted,
    notifyBookingCancelled
} from '../services/bookingNotification.service.js';
export const estimateBookingPrice = async (req, res, next) => {
    try {
        const { carId, tripType = 'one-way', totalKm = 0, pickupTime = null, days = 1 } = req.body;

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid vehicle ID');
        }

        const car = await Car.findById(carId).lean();
        if (!car || !car.isAvailable) {
            return sendError(res, HTTP_STATUS.NOT_FOUND, 'Vehicle not found or unavailable');
        }

        const safeKm = Math.max(0, Number(totalKm) || 0);
        const ratePerKm =
            tripType === 'round-trip'
                ? Number(car.pricing?.roundTripPerKm || car.pricing?.oneWayPerKm || 0)
                : Number(car.pricing?.oneWayPerKm || car.pricing?.roundTripPerKm || 0);

        const baseFare = Number((safeKm * ratePerKm).toFixed(2));
        const driverAllowanceRate = Math.max(0, Number(car.driverCharge) || 0);
        const safeDays = Math.max(1, Number(days) || 1);
        const driverAllowance = Number((driverAllowanceRate * safeDays).toFixed(2));

        const breakdown = calculateAuthoritativePricing({
            baseFare,
            includedKm: safeKm,
            actualKm: safeKm,
            extraKmRate: ratePerKm,
            driverAllowance,
            nightChargeConfig: {
                enabled: false,
                amount: 0,
                scheduledTime: pickupTime,
            },
        });

        return sendResponse(res, HTTP_STATUS.OK, 'Price estimate calculated', {
            ...breakdown,
            ratePerKm,
            tripType,
            driverAllowanceBasis: 'per-day',
            driverAllowanceRate,
            driverAllowanceUnits: safeDays,
            excludedCharges: ['Toll tax (actuals)', 'Parking (actuals)', 'State permit (if applicable)'],
        });
    } catch (error) {
        next(error);
    }
};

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
            phone,
            specialInstructions
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid car ID'
            );
        }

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
                ? car.pricing?.oneWayPerKm
                : car.pricing?.roundTripPerKm;

        if (
            typeof pricePerKm !== 'number' ||
            !Number.isFinite(pricePerKm) ||
            pricePerKm <= 0
        ) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Pricing not available for this trip type'
            );
        }

        // 4. Calculate total price on backend & snapshot car-wise driver charge
        const numericTotalKm = Number(totalKm);
        const totalPrice = Number(
            (numericTotalKm * pricePerKm).toFixed(2)
        );
        const driverChargeSnapshot =
            typeof car.driverCharge === 'number' && Number.isFinite(car.driverCharge)
                ? car.driverCharge
                : 0;

        const parsedStartDate = new Date(startDate);
        const parsedEndDate = new Date(endDate);

        // 5. Check overlapping active bookings
        const overlappingBooking = await Booking.findOne({
            car: carId,
            status: { $in: ['pending', 'confirmed'] },
            startDate: { $lt: parsedEndDate },
            endDate: { $gt: parsedStartDate }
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
            pickupLocation: pickupLocation.trim(),
            dropLocation: dropLocation.trim(),
            startDate: parsedStartDate,
            endDate: parsedEndDate,
            totalKm: numericTotalKm,
            pricePerKm,
            driverCharge: driverChargeSnapshot,
            totalPrice,
            phone: phone.trim(),
            specialInstructions: typeof specialInstructions === 'string'
                ? specialInstructions.trim()
                : '',
            status: 'pending'
        });

        // 7. Send booking notifications to owner and customer
        void notifyNewBooking(booking._id);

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


export const getMyBookings = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(
            50,
            Math.max(1, Number(limit) || 10)
        );

        const filter = {
            user: req.user.id
        };

        if (status) {
            filter.status = status;
        }

        const [bookings, totalBookings] = await Promise.all([
            Booking.find(filter)
                .populate('car')
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            Booking.countDocuments(filter)
        ]);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Your bookings fetched successfully',
            {
                bookings,
                pagination: {
                    totalBookings,
                    currentPage,
                    totalPages: Math.ceil(totalBookings / pageLimit),
                    limit: pageLimit
                }
            }
        );

    } catch (error) {
        next(error);
    }
};



export const getBookingById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid booking ID'
            );
        }

        const isAdmin = req.user?.role === 'admin';
        const filter = isAdmin
            ? { _id: id }
            : { _id: id, user: req.user.id };

        // Admins can view any booking; customers can only view their own
        const booking = await Booking.findOne(filter)
            .populate('car')
            .populate('user', 'name email phone');

        if (!booking) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Booking not found'
            );
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Booking details fetched successfully',
            booking
        );

    } catch (error) {
        next(error);
    }
};



export const cancelBooking = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid booking ID'
            );
        }

        const booking = await Booking.findOne({
            _id: id,
            user: req.user.id
        });

        if (!booking) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Booking not found'
            );
        }

        if (!['pending', 'confirmed'].includes(booking.status)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                `Booking cannot be cancelled because its status is ${booking.status}`
            );
        }

        booking.status = 'cancelled';
        await booking.save();
        // Notify owner about booking cancellation
        await notifyBookingCancelled(booking._id);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Booking cancelled successfully',
            booking
        );

    } catch (error) {
        next(error);
    }
};



export const getAllBookings = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(
            50,
            Math.max(1, Number(limit) || 10)
        );

        const filter = {};

        if (status) {
            const allowedStatuses = [
                'pending',
                'confirmed',
                'rejected',
                'cancelled',
                'completed'
            ];

            if (!allowedStatuses.includes(status)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Invalid booking status'
                );
            }

            filter.status = status;
        }

        const [bookings, totalBookings] = await Promise.all([
            Booking.find(filter)
                .populate('user', 'name email phone')
                .populate('car')
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            Booking.countDocuments(filter)
        ]);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'All bookings fetched successfully',
            {
                bookings,
                pagination: {
                    totalBookings,
                    currentPage,
                    totalPages: Math.ceil(totalBookings / pageLimit),
                    limit: pageLimit
                }
            }
        );

    } catch (error) {
        next(error);
    }
};




export const updateBookingStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, finalAgreedFare } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid booking ID'
            );
        }

        const allowedTransitions = {
            pending: ['confirmed', 'rejected', 'cancelled'],
            confirmed: ['completed', 'cancelled'],
            rejected: [],
            cancelled: [],
            completed: []
        };

        const booking = await Booking.findById(id);

        if (!booking) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Booking not found'
            );
        }

        if (!allowedTransitions[booking.status]?.includes(status)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                `Cannot change booking status from ${booking.status} to ${status}`
            );
        }

        const updatePayload = {
            status,
            statusUpdatedBy: req.user.id,
            statusUpdatedAt: new Date()
        };

        if (status === 'confirmed') {
            const parsedFare = Number(finalAgreedFare);
            if (
                finalAgreedFare === undefined ||
                finalAgreedFare === null ||
                finalAgreedFare === '' ||
                !Number.isFinite(parsedFare) ||
                parsedFare < 0
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Final agreed fare is required and must be a valid non-negative number to confirm a booking'
                );
            }

            updatePayload.finalAgreedFare = Number(parsedFare.toFixed(2));

            const overlappingBooking = await Booking.findOne({
                _id: { $ne: booking._id },
                car: booking.car,
                status: 'confirmed',
                startDate: { $lt: booking.endDate },
                endDate: { $gt: booking.startDate }
            });

            if (overlappingBooking) {
                return sendError(
                    res,
                    HTTP_STATUS.CONFLICT,
                    'Car is already confirmed for another booking during these dates'
                );
            }
        } else if (finalAgreedFare !== undefined && finalAgreedFare !== null && finalAgreedFare !== '') {
            const parsedFare = Number(finalAgreedFare);
            if (!Number.isFinite(parsedFare) || parsedFare < 0) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Final agreed fare must be a valid non-negative number'
                );
            }
            updatePayload.finalAgreedFare = Number(parsedFare.toFixed(2));
        }

        // Atomic status transition prevents stale concurrent updates
        const updatedBooking = await Booking.findOneAndUpdate(
            {
                _id: id,
                status: booking.status
            },
            {
                $set: updatePayload
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate('user', 'name email phone')
            .populate('car');

        if (!updatedBooking) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Booking status was changed by another request. Please refresh.'
            );
        }

        if (status === 'confirmed') {
            await notifyBookingConfirmed(updatedBooking._id);
        } else if (status === 'rejected') {
            await notifyBookingRejected(updatedBooking._id);
        } else if (status === 'cancelled') {
            await notifyBookingCancelled(updatedBooking._id);
        } else if (status === 'completed') {
            await notifyBookingCompleted(updatedBooking._id);
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Booking status updated successfully',
            updatedBooking
        );

    } catch (error) {
        next(error);
    }
};

