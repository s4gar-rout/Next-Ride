import mongoose from 'mongoose';
import Car from '../models/car.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';
import { uploadMultipleImages, deleteImage } from '../utils/imagekit.utils.js';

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
        const driverCharge =
            req.body.driverCharge !== undefined && req.body.driverCharge !== ''
                ? Number(req.body.driverCharge)
                : 0;

        if (!Number.isFinite(driverCharge) || driverCharge < 0) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Driver charge must be a valid non-negative number'
            );
        }

        const isPriceNegotiable =
            req.body.isPriceNegotiable === true ||
            req.body.isPriceNegotiable === 'true';

        const priceNegotiationMessage =
            typeof req.body.priceNegotiationMessage === 'string'
                ? req.body.priceNegotiationMessage.trim()
                : '';

        const description =
            typeof req.body.description === 'string'
                ? req.body.description.trim()
                : '';

        let features = [];
        if (Array.isArray(req.body.features)) {
            features = req.body.features
                .map((item) => String(item).trim())
                .filter(Boolean);
        } else if (typeof req.body.features === 'string' && req.body.features.trim()) {
            try {
                const parsed = JSON.parse(req.body.features);
                if (Array.isArray(parsed)) {
                    features = parsed.map((item) => String(item).trim()).filter(Boolean);
                }
            } catch {
                features = req.body.features
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean);
            }
        }

        const car = new Car({
            brand,
            model,
            category,
            registrationNumber: normalizedRegistrationNumber,
            fuelType,
            transmission,
            seatingCapacity,
            pricing,
            driverCharge,
            isPriceNegotiable,
            priceNegotiationMessage,
            description,
            features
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




export const getAllCars = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            category,
            fuelType,
            seatingCapacity,
            search
        } = req.query;

        const currentPage = Math.max(1, Number(page));
        const pageLimit = Math.min(50, Math.max(1, Number(limit)));
        const skip = (currentPage - 1) * pageLimit;

        const filter = {
            isDeleted: false,
            isAvailable: true
        };

        if (category) filter.category = category;
        if (fuelType) filter.fuelType = fuelType;

        if (seatingCapacity) {
            filter.seatingCapacity = Number(seatingCapacity);
        }

        if (search) {
            filter.$or = [
                { brand: { $regex: search, $options: 'i' } },
                { model: { $regex: search, $options: 'i' } }
            ];
        }

        const [cars, totalCars] = await Promise.all([
            Car.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Car.countDocuments(filter)
        ]);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Cars fetched successfully',
            {
                cars,
                pagination: {
                    totalCars,
                    currentPage,
                    totalPages: Math.ceil(totalCars / pageLimit),
                    limit: pageLimit
                }
            }
        );

    } catch (error) {
        next(error);
    }
};


export const getCarById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid car ID'
            );
        }

        // Find car
        const car = await Car.findOne({
            _id: id,
            isDeleted: false,
            isAvailable: true
        });

        if (!car) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Car not found'
            );
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Car fetched successfully',
            car
        );

    } catch (error) {
        next(error);
    }
};


export const updateCar = async (req, res, next) => {
    let uploadedImages = [];

    try {
        const { id } = req.params;

        // Validate car ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid car ID'
            );
        }

        // Find existing car
        const car = await Car.findOne({
            _id: id,
            isDeleted: false
        });

        if (!car) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Car not found'
            );
        }

        // Update car availability
        if (req.body.isAvailable !== undefined) {
            const availability = req.body.isAvailable;

            if (
                availability !== true &&
                availability !== false &&
                availability !== 'true' &&
                availability !== 'false'
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'isAvailable must be a boolean value'
                );
            }

            car.isAvailable =
                availability === true || availability === 'true';
        }

        const {
            brand,
            model,
            category,
            registrationNumber,
            fuelType,
            transmission,
            seatingCapacity
        } = req.body;

        // Check duplicate registration number
        if (registrationNumber) {
            const normalizedRegistrationNumber =
                registrationNumber.toUpperCase().trim();

            const existingCar = await Car.findOne({
                registrationNumber: normalizedRegistrationNumber,
                _id: { $ne: id }
            });

            if (existingCar) {
                return sendError(
                    res,
                    HTTP_STATUS.CONFLICT,
                    'Car with this registration number already exists'
                );
            }

            car.registrationNumber = normalizedRegistrationNumber;
        }

        // Update basic fields
        if (brand !== undefined) car.brand = brand;
        if (model !== undefined) car.model = model;
        if (category !== undefined) car.category = category;
        if (fuelType !== undefined) car.fuelType = fuelType;
        if (transmission !== undefined) car.transmission = transmission;
        if (seatingCapacity !== undefined) {
            car.seatingCapacity = Number(seatingCapacity);
        }

        // Update pricing
        const oneWayPrice = req.body['pricing.oneWayPerKm'];
        const roundTripPrice = req.body['pricing.roundTripPerKm'];

        if (oneWayPrice !== undefined && oneWayPrice !== '') {
            car.pricing.oneWayPerKm = Number(oneWayPrice);
        }

        if (roundTripPrice !== undefined && roundTripPrice !== '') {
            car.pricing.roundTripPerKm = Number(roundTripPrice);
        }

        // Validate pricing
        for (const price of [
            car.pricing.oneWayPerKm,
            car.pricing.roundTripPerKm
        ]) {
            if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Pricing must contain valid non-negative numbers'
                );
            }
        }

        // Update driverCharge
        if (req.body.driverCharge !== undefined && req.body.driverCharge !== '') {
            const parsedDriverCharge = Number(req.body.driverCharge);
            if (!Number.isFinite(parsedDriverCharge) || parsedDriverCharge < 0) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Driver charge must be a valid non-negative number'
                );
            }
            car.driverCharge = parsedDriverCharge;
        }

        // Update negotiable pricing
        if (req.body.isPriceNegotiable !== undefined) {
            car.isPriceNegotiable =
                req.body.isPriceNegotiable === true ||
                req.body.isPriceNegotiable === 'true';
        }

        if (req.body.priceNegotiationMessage !== undefined) {
            car.priceNegotiationMessage = String(req.body.priceNegotiationMessage).trim();
        }

        if (req.body.description !== undefined) {
            car.description = String(req.body.description).trim();
        }

        if (req.body.features !== undefined) {
            if (Array.isArray(req.body.features)) {
                car.features = req.body.features
                    .map((item) => String(item).trim())
                    .filter(Boolean);
            } else if (typeof req.body.features === 'string') {
                try {
                    const parsed = JSON.parse(req.body.features);
                    if (Array.isArray(parsed)) {
                        car.features = parsed.map((item) => String(item).trim()).filter(Boolean);
                    }
                } catch {
                    car.features = req.body.features
                        .split(',')
                        .map((item) => item.trim())
                        .filter(Boolean);
                }
            }
        }

        // Upload new images and append to existing images
        if (req.files?.length > 0) {
            if (car.images.length + req.files.length > 5) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Maximum 5 images are allowed per car'
                );
            }

            uploadedImages = await uploadMultipleImages(req.files, car._id);
            car.images.push(...uploadedImages);
        }

        await car.save();

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Car updated successfully',
            car
        );

    } catch (error) {
        if (uploadedImages.length > 0) {
            await Promise.allSettled(
                uploadedImages.map(image => deleteImage(image.fileId))
            );
        }

        next(error);
    }
};

export const deleteCar = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate car ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid car ID'
            );
        }

        // Find car
        const car = await Car.findOne({
            _id: id,
            isDeleted: false
        });

        if (!car) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Car not found'
            );
        }

        // Soft delete
        car.isDeleted = true;
        car.isAvailable = false;

        await car.save();

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Car deleted successfully',
            null
        );

    } catch (error) {
        next(error);
    }
};


