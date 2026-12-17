
import TourPackage from '../models/tourPackage.model.js';
import imagekit from '../config/imagekit.js';

import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';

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
