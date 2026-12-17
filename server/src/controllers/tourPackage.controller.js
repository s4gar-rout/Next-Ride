import mongoose from 'mongoose';
import TourPackage from '../models/tourPackage.model.js';
import imagekit from '../config/imagekit.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

export const createTourPackage = async (req, res, next) => {
    let uploadedFileId = null;

    try {
        const {
            packageName,
            destination,
            description,
            duration,
            price
        } = req.body;

        // Check image
        if (!req.file) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                success: false,
                message: 'Tour package image is required'
            });
        }

        // Upload image to ImageKit
        const extension = req.file.mimetype.split('/')[1];

        const result = await imagekit.upload({
            file: req.file.buffer,
            fileName: `tour-package-${Date.now()}.${extension}`,
            folder: '/nextride/tour-packages'
        });

        uploadedFileId = result.fileId;

        // Create package
        const tourPackage = await TourPackage.create({
            packageName,
            destination,
            description,
            duration,
            price: Number(price),
            image: {
                url: result.url,
                fileId: result.fileId
            }
        });

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Tour package created successfully',
            tourPackage
        );

    } catch (error) {

        // Cleanup uploaded image if database save fails
        if (uploadedFileId) {
            await imagekit.deleteFile(uploadedFileId).catch(() => { });
        }

        next(error);
    }
};



export const getAllTourPackages = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            search
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

        // Only show non-deleted packages
        const filter = {
            isDeleted: false
        };

        // Search by package name or destination
        if (search) {
            filter.$or = [
                { packageName: { $regex: search, $options: 'i' } },
                { destination: { $regex: search, $options: 'i' } }
            ];
        }

        const [packages, totalPackages] = await Promise.all([
            TourPackage.find(filter)
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            TourPackage.countDocuments(filter)
        ]);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Tour packages fetched successfully',
            {
                packages,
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



export const getTourPackageById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate package ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid tour package ID'
            );
        }

        // Find package
        const tourPackage = await TourPackage.findOne({
            _id: id,
            isDeleted: false
        });

        if (!tourPackage) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Tour package not found'
            );
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Tour package fetched successfully',
            tourPackage
        );

    } catch (error) {
        next(error);
    }
};



export const updateTourPackage = async (req, res, next) => {
    let uploadedFileId = null;

    try {
        const { id } = req.params;

        // Validate package ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid tour package ID'
            );
        }

        // Find existing package
        const tourPackage = await TourPackage.findOne({
            _id: id,
            isDeleted: false
        });

        if (!tourPackage) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Tour package not found'
            );
        }

        // Update provided fields
        const {
            packageName,
            destination,
            description,
            duration,
            price
        } = req.body;

        if (packageName !== undefined) {
            tourPackage.packageName = packageName;
        }

        if (destination !== undefined) {
            tourPackage.destination = destination;
        }

        if (description !== undefined) {
            tourPackage.description = description;
        }

        if (duration !== undefined) {
            tourPackage.duration = duration;
        }

        if (price !== undefined) {
            tourPackage.price = Number(price);
        }

        // Upload new image if provided
        if (req.file) {
            const extension = req.file.mimetype.split('/')[1];

            const result = await imagekit.upload({
                file: req.file.buffer,
                fileName: `tour-package-${Date.now()}.${extension}`,
                folder: '/nextride/tour-packages'
            });

            uploadedFileId = result.fileId;

            // Delete old image after successful upload
            const oldFileId = tourPackage.image.fileId;

            tourPackage.image = {
                url: result.url,
                fileId: result.fileId
            };

            await tourPackage.save();

            if (oldFileId) {
                await imagekit.deleteFile(oldFileId).catch(() => { });
            }
        } else {
            await tourPackage.save();
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Tour package updated successfully',
            tourPackage
        );

    } catch (error) {

        // Cleanup newly uploaded image if update fails
        if (uploadedFileId) {
            await imagekit.deleteFile(uploadedFileId).catch(() => { });
        }

        next(error);
    }
};



export const deleteTourPackage = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate package ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid tour package ID'
            );
        }

        // Find active package
        const tourPackage = await TourPackage.findOne({
            _id: id,
            isDeleted: false
        });

        if (!tourPackage) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Tour package not found'
            );
        }

        // Soft delete
        tourPackage.isDeleted = true;
        await tourPackage.save();

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Tour package deleted successfully',
            null
        );

    } catch (error) {
        next(error);
    }
};
