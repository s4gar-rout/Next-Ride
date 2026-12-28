
import mongoose from 'mongoose';

import LocalPackage from '../models/localPackage.model.js';
import Car from '../models/car.model.js';
import imagekit from '../config/imagekit.js';

import { HTTP_STATUS } from '../constants/httpStatus.js';
import { logger } from '../utils/logger.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

// Populate all linked cars
const carPopulate = {
    path: 'availableCars.car',
    select: 'brand model category registrationNumber images isAvailable isDeleted'
};

// Upload local package image to ImageKit
const uploadLocalImage = async (file) => {
    const extension = file.mimetype.split('/')[1];

    const result = await imagekit.upload({
        file: file.buffer,
        fileName: `local-package-${Date.now()}-${Math.round(Math.random() * 1e9)}.${extension}`,
        folder: '/nextride/local-packages'
    });

    return {
        url: result.url,
        fileId: result.fileId
    };
};

// Validate all assigned cars
const validateAvailableCars = async (availableCars) => {
    if (!Array.isArray(availableCars) || availableCars.length === 0) {
        return {
            valid: false,
            message: 'At least one car must be assigned'
        };
    }

    const carIds = availableCars.map((item) => item.car);

    if (carIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
        return {
            valid: false,
            message: 'One or more car IDs are invalid'
        };
    }

    const uniqueIds = new Set(carIds.map((id) => id.toString()));

    if (uniqueIds.size !== carIds.length) {
        return {
            valid: false,
            message: 'Duplicate cars are not allowed'
        };
    }

    for (const item of availableCars) {
        if (
            item.packagePrice === undefined ||
            item.packagePrice === null ||
            !Number.isFinite(Number(item.packagePrice)) ||
            Number(item.packagePrice) < 0
        ) {
            return {
                valid: false,
                message: 'Every car must have a valid package price'
            };
        }
    }

    const existingCars = await Car.find({
        _id: { $in: carIds },
        isDeleted: false,
        isAvailable: true
    }).select('_id');

    if (existingCars.length !== uniqueIds.size) {
        return {
            valid: false,
            message: 'One or more selected cars are unavailable or not found'
        };
    }

    return { valid: true };
};

// Parse availableCars from multipart form-data
const parseAvailableCars = (value) => {
    if (typeof value === 'string') {
        return JSON.parse(value);
    }

    return value;
};

// CREATE LOCAL PACKAGE
export const createLocalPackage = async (req, res, next) => {
    let uploadedFileId = null;

    try {
        if (!req.file) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Local package image is required'
            );
        }

        const {
            packageName,
            durationHours,
            includedKm,
            extraKmRate,
            extraHourRate
        } = req.body;

        let availableCars;

        try {
            availableCars = parseAvailableCars(req.body.availableCars);
        } catch {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'availableCars must contain valid JSON'
            );
        }

        const carValidation = await validateAvailableCars(availableCars);

        if (!carValidation.valid) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                carValidation.message
            );
        }

        const image = await uploadLocalImage(req.file);
        uploadedFileId = image.fileId;

        const localPackage = await LocalPackage.create({
            packageName,
            durationHours: Number(durationHours),
            includedKm: Number(includedKm),

            availableCars: availableCars.map((item) => ({
                car: item.car,
                packagePrice: Number(item.packagePrice)
            })),

            extraKmRate: Number(extraKmRate),
            extraHourRate: Number(extraHourRate),
            image
        });

        const populatedPackage = await LocalPackage.findById(
            localPackage._id
        ).populate(carPopulate);

        uploadedFileId = null;

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Local package created successfully',
            populatedPackage
        );

    } catch (error) {
        if (uploadedFileId) {
            await imagekit.deleteFile(uploadedFileId).catch(() => {});
        }

        next(error);
    }
};


// GET ALL ACTIVE LOCAL PACKAGES
export const getAllLocalPackages = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            car,
            search
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);

        const pageLimit = Math.min(
            50,
            Math.max(1, Number(limit) || 10)
        );

        const filter = {
            isDeleted: false,
            isActive: true
        };

        if (car) {
            if (!mongoose.Types.ObjectId.isValid(car)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Invalid car ID'
                );
            }

            filter['availableCars.car'] = car;
        }

        if (search?.trim()) {
            filter.packageName = {
                $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                $options: 'i'
            };
        }

        const [packages, totalPackages] = await Promise.all([
            LocalPackage.find(filter)
                .populate(carPopulate)
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            LocalPackage.countDocuments(filter)
        ]);

        // Remove unavailable cars from public response
        const filteredPackages = packages.map((pkg) => {
            const item = pkg.toObject();

            item.availableCars = item.availableCars.filter(
                (entry) =>
                    entry.car &&
                    !entry.car.isDeleted &&
                    entry.car.isAvailable
            );

            return item;
        }).filter((pkg) => pkg.availableCars.length > 0);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Local packages fetched successfully',
            {
                packages: filteredPackages,
                pagination: {
                    totalPackages,
                    currentPage,
                    totalPages: Math.ceil(totalPackages / pageLimit),
                    limit: pageLimit
                }
            }
        );

    } catch (error) {
        next(error);
    }
};


export const getAllLocalPackagesForAdmin = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            car,
            search,
            isActive
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);

        const pageLimit = Math.min(
            50,
            Math.max(1, Number(limit) || 10)
        );

        const filter = {
            isDeleted: false
        };

        // Filter by car
        if (car) {
            if (!mongoose.Types.ObjectId.isValid(car)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Invalid car ID'
                );
            }

            filter['availableCars.car'] = car;
        }

        // Filter by active/inactive status
        if (isActive !== undefined) {
            if (!['true', 'false'].includes(isActive)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'isActive must be true or false'
                );
            }

            filter.isActive = isActive === 'true';
        }

        // Search by package name
        if (search?.trim()) {
            const safeSearch = search
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.packageName = {
                $regex: safeSearch,
                $options: 'i'
            };
        }

        const [packages, totalPackages] = await Promise.all([
            LocalPackage.find(filter)
                .populate(carPopulate)
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            LocalPackage.countDocuments(filter)
        ]);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Admin local packages fetched successfully',
            {
                packages,
                pagination: {
                    totalPackages,
                    currentPage,
                    totalPages: Math.ceil(
                        totalPackages / pageLimit
                    ),
                    limit: pageLimit
                }
            }
        );

    } catch (error) {
        next(error);
    }
};



// GET LOCAL PACKAGE BY ID
export const getLocalPackageById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid package ID'
            );
        }

        const localPackage = await LocalPackage.findOne({
            _id: id,
            isDeleted: false,
            isActive: true
        }).populate(carPopulate);

        if (!localPackage) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Local package not found'
            );
        }

        const result = localPackage.toObject();

        result.availableCars = result.availableCars.filter(
            (entry) =>
                entry.car &&
                !entry.car.isDeleted &&
                entry.car.isAvailable
        );

        if (result.availableCars.length === 0) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'No cars are currently available for this package'
            );
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Local package fetched successfully',
            result
        );

    } catch (error) {
        next(error);
    }
};


// UPDATE LOCAL PACKAGE
export const updateLocalPackage = async (req, res, next) => {
    let uploadedFileId = null;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid package ID'
            );
        }

        const localPackage = await LocalPackage.findOne({
            _id: id,
            isDeleted: false
        });

        if (!localPackage) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Local package not found'
            );
        }

        const {
            packageName,
            durationHours,
            includedKm,
            extraKmRate,
            extraHourRate,
            isActive
        } = req.body;

        if (packageName !== undefined) {
            localPackage.packageName = packageName;
        }

        if (durationHours !== undefined) {
            localPackage.durationHours = Number(durationHours);
        }

        if (includedKm !== undefined) {
            localPackage.includedKm = Number(includedKm);
        }

        if (extraKmRate !== undefined) {
            localPackage.extraKmRate = Number(extraKmRate);
        }

        if (extraHourRate !== undefined) {
            localPackage.extraHourRate = Number(extraHourRate);
        }

        if (isActive !== undefined) {
            localPackage.isActive =
                isActive === true || isActive === 'true';
        }

        // Update complete car list when provided
        if (req.body.availableCars !== undefined) {
            let availableCars;

            try {
                availableCars = parseAvailableCars(req.body.availableCars);
            } catch {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'availableCars must contain valid JSON'
                );
            }

            const carValidation = await validateAvailableCars(availableCars);

            if (!carValidation.valid) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    carValidation.message
                );
            }

            localPackage.availableCars = availableCars.map((item) => ({
                car: item.car,
                packagePrice: Number(item.packagePrice)
            }));
        }

        let oldFileId = null;

        if (req.file) {
            const image = await uploadLocalImage(req.file);

            uploadedFileId = image.fileId;
            oldFileId = localPackage.image?.fileId;

            localPackage.image = image;
        }

        await localPackage.save();

        uploadedFileId = null;

        if (oldFileId) {
            await imagekit.deleteFile(oldFileId).catch((error) => {
                logger.error('Old local package image deletion failed', {
                    message: error.message,
                });
            });
        }

        const updatedPackage = await LocalPackage.findById(
            id
        ).populate(carPopulate);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Local package updated successfully',
            updatedPackage
        );

    } catch (error) {
        if (uploadedFileId) {
            await imagekit.deleteFile(uploadedFileId).catch(() => {});
        }

        next(error);
    }
};


// DELETE LOCAL PACKAGE (SOFT DELETE)
export const deleteLocalPackage = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid package ID'
            );
        }

        const localPackage = await LocalPackage.findOne({
            _id: id,
            isDeleted: false
        });

        if (!localPackage) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Local package not found'
            );
        }

        localPackage.isDeleted = true;
        localPackage.isActive = false;

        await localPackage.save();

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Local package deleted successfully',
            null
        );

    } catch (error) {
        next(error);
    }
};
