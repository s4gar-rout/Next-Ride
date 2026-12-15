
import mongoose from 'mongoose';
import LocalPackage from '../models/localPackage.model.js';
import Car from '../models/car.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

export const createLocalPackage = async (req, res, next) => {
    try {
        const {
            car,
            packageName,
            durationHours,
            includedKm,
            basePrice,
            extraKmRate,
            extraHourRate
        } = req.body;

        const existingCar = await Car.findOne({
            _id: car,
            isDeleted: false,
            isAvailable: true
        });

        if (!existingCar) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Available car not found'
            );
        }

        const localPackage = await LocalPackage.create({
            car,
            packageName,
            durationHours,
            includedKm,
            basePrice,
            extraKmRate,
            extraHourRate
        });

        const populatedPackage = await LocalPackage.findById(
            localPackage._id
        ).populate('car', 'brand model category registrationNumber images');

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Local package created successfully',
            localPackage
        );
    } catch (error) {
        next(error);
    }
};


