
import Car from '../models/car.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';
import { uploadMultipleImages,deleteImage } from '../utils/imagekit.utils.js';

export const createCar = async (req, res, next) => {
    let uploadedImages = [];

    try {
        const {
            brand,
            model,
            category,
            registrationNumber,
            fuelType,
            transmission,
            seatingCapacity
        } = req.body;

        // Parse pricing from multipart/form-data
        const pricing = {
            oneWayPerKm: req.body['pricing.oneWayPerKm'] !== undefined
                && req.body['pricing.oneWayPerKm'] !== ''
                ? Number(req.body['pricing.oneWayPerKm'])
                : undefined,

            roundTripPerKm: req.body['pricing.roundTripPerKm'] !== undefined
                && req.body['pricing.roundTripPerKm'] !== ''
                ? Number(req.body['pricing.roundTripPerKm'])
                : undefined
        };

        // Validate pricing
        const hasOneWayPrice = pricing.oneWayPerKm !== undefined;
        const hasRoundTripPrice = pricing.roundTripPerKm !== undefined;

        if (!hasOneWayPrice && !hasRoundTripPrice) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'At least one pricing option is required'
            );
        }

        if (
            (hasOneWayPrice &&
                (!Number.isFinite(pricing.oneWayPerKm) || pricing.oneWayPerKm < 0)) ||
            (hasRoundTripPrice &&
                (!Number.isFinite(pricing.roundTripPerKm) || pricing.roundTripPerKm < 0))
        ) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Pricing must contain valid non-negative numbers'
            );
        }

        // Check duplicate registration number
        const normalizedRegistrationNumber = registrationNumber.toUpperCase().trim();

        const existingCar = await Car.findOne({
            registrationNumber: normalizedRegistrationNumber
        });

        if (existingCar) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Car with this registration number already exists'
            );
        }

        // Create car document
        const car = new Car({
            brand,
            model,
            category,
            registrationNumber: normalizedRegistrationNumber,
            fuelType,
            transmission,
            seatingCapacity,
            pricing
        });

        // Upload images to ImageKit
        if (req.files?.length > 0) {
            uploadedImages = await uploadMultipleImages(
                req.files,
                car._id
            );

            car.images = uploadedImages;
        }

        // Save car in MongoDB
        await car.save();

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Car added successfully',
            car
        );

    } catch (error) {

        // Cleanup uploaded images if database save fails
        if (uploadedImages.length > 0) {
            await Promise.allSettled(
                uploadedImages.map(image =>
                    deleteImage(image.fileId)
                )
            );
        }

        next(error);
    }
};
