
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

export const getAllLocalPackages = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            car,
            search
        } = req.query;

        const currentPage = Math.max(1, Number(page));
        const pageLimit = Math.min(50, Math.max(1, Number(limit)));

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

            filter.car = car;
        }

        if (search) {
            filter.packageName = {
                $regex: search,
                $options: 'i'
            };
        }

        const [packages, totalPackages] = await Promise.all([
            LocalPackage.find(filter)
                .populate(
                    'car',
                    'brand model category registrationNumber images'
                )
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            LocalPackage.countDocuments(filter)
        ]);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Local packages fetched successfully',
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

