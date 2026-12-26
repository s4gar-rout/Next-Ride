import mongoose from "mongoose";

import TourPackage from "../models/tourPackage.model.js";
import Car from "../models/car.model.js";
import imagekit from "../config/imagekit.js";

import { HTTP_STATUS } from "../constants/httpStatus.js";
import { sendResponse } from "../utils/ApiResponse.js";
import { sendError } from "../utils/ApiError.js";

const carPopulate = {
  path: "availableCars.car",
  select:
    "brand model category registrationNumber images seatingCapacity fuelType transmission isAvailable isDeleted",
};

const parseAvailableCars = (value) => {
  if (typeof value === "string") {
    return JSON.parse(value);
  }

  return value;
};

const validateAvailableCars = async (availableCars) => {
  if (!Array.isArray(availableCars) || availableCars.length === 0) {
    return {
      valid: false,
      message: "At least one available car is required",
    };
  }

  const carIds = [];
  const seenIds = new Set();

  for (const item of availableCars) {
    if (
      !item ||
      !mongoose.Types.ObjectId.isValid(item.car)
    ) {
      return {
        valid: false,
        message: "Invalid car ID in availableCars",
      };
    }

    const carId = String(item.car);

    if (seenIds.has(carId)) {
      return {
        valid: false,
        message: "Duplicate cars are not allowed",
      };
    }

    seenIds.add(carId);

    const packagePrice = Number(item.packagePrice);

    if (
      item.packagePrice === undefined ||
      item.packagePrice === null ||
      item.packagePrice === "" ||
      !Number.isFinite(packagePrice) ||
      packagePrice < 0
    ) {
      return {
        valid: false,
        message: "Every car must have a valid non-negative package price",
      };
    }

    carIds.push(carId);
  }

  const availableCarCount = await Car.countDocuments({
    _id: { $in: carIds },
    isDeleted: false,
    isAvailable: true,
  });

  if (availableCarCount !== carIds.length) {
    return {
      valid: false,
      message: "One or more selected cars are unavailable or do not exist",
    };
  }

  return {
    valid: true,
    data: availableCars.map((item) => ({
      car: item.car,
      packagePrice: Number(item.packagePrice),
    })),
  };
};

const filterAvailableCars = (tourPackage) => {
  const packageObject = tourPackage.toObject
    ? tourPackage.toObject()
    : tourPackage;

  packageObject.availableCars = (
    packageObject.availableCars || []
  ).filter((item) => {
    const car = item.car;

    return (
      car &&
      !car.isDeleted &&
      car.isAvailable
    );
  });

  return packageObject;
};

// Admin: Create Tour Package
export const createTourPackage = async (req, res, next) => {
  let uploadedFileId = null;

  try {
    const {
      packageName,
      destination,
      description,
      duration,
    } = req.body;

    if (!req.file) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        "Tour package image is required"
      );
    }

    let availableCars;

    try {
      availableCars = parseAvailableCars(req.body.availableCars);
    } catch {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        "availableCars must contain valid JSON"
      );
    }

    const validation = await validateAvailableCars(availableCars);

    if (!validation.valid) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        validation.message
      );
    }

    const extension = req.file.mimetype.split("/")[1];

    const result = await imagekit.upload({
      file: req.file.buffer,
      fileName: `tour-package-${Date.now()}.${extension}`,
      folder: "/nextride/tour-packages",
    });

    uploadedFileId = result.fileId;

    const tourPackage = await TourPackage.create({
      packageName,
      destination,
      description,
      duration,
      availableCars: validation.data,
      image: {
        url: result.url,
        fileId: result.fileId,
      },
    });

    return sendResponse(
      res,
      HTTP_STATUS.CREATED,
      "Tour package created successfully",
      tourPackage
    );
  } catch (error) {
    if (uploadedFileId) {
      await imagekit.deleteFile(uploadedFileId).catch(() => {});
    }

    next(error);
  }
};

// Public: Get All Active Tour Packages
export const getAllTourPackages = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      car,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(
      50,
      Math.max(1, Number(limit) || 10)
    );

    const filter = {
      isDeleted: false,
      isActive: true,
    };

    if (search) {
      filter.$or = [
        {
          packageName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          destination: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    if (car) {
      if (!mongoose.Types.ObjectId.isValid(car)) {
        return sendError(
          res,
          HTTP_STATUS.BAD_REQUEST,
          "Invalid car ID"
        );
      }

      filter["availableCars.car"] = car;
    }

    const [packages, totalPackages] = await Promise.all([
      TourPackage.find(filter)
        .populate(carPopulate)
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),

      TourPackage.countDocuments(filter),
    ]);

    const filteredPackages = packages
      .map((tourPackage) => {
        tourPackage.availableCars = (
          tourPackage.availableCars || []
        ).filter((item) => {
          const linkedCar = item.car;

          return (
            linkedCar &&
            !linkedCar.isDeleted &&
            linkedCar.isAvailable
          );
        });

        return tourPackage;
      })
      .filter(
        (tourPackage) => tourPackage.availableCars.length > 0
      );

    return sendResponse(
      res,
      HTTP_STATUS.OK,
      "Tour packages fetched successfully",
      {
        packages: filteredPackages,
        pagination: {
          totalPackages,
          currentPage,
          totalPages: Math.ceil(totalPackages / pageLimit),
          limit: pageLimit,
        },
      }
    );
  } catch (error) {
    next(error);
  }
};

// Public: Get Single Tour Package
export const getTourPackageById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        "Invalid tour package ID"
      );
    }

    const tourPackage = await TourPackage.findOne({
      _id: id,
      isDeleted: false,
      isActive: true,
    }).populate(carPopulate);

    if (!tourPackage) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        "Tour package not found"
      );
    }

    const result = filterAvailableCars(tourPackage);

    if (result.availableCars.length === 0) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        "No cars are currently available for this tour package"
      );
    }

    return sendResponse(
      res,
      HTTP_STATUS.OK,
      "Tour package fetched successfully",
      result
    );
  } catch (error) {
    next(error);
  }
};

// Admin: Update Tour Package
export const updateTourPackage = async (req, res, next) => {
  let uploadedFileId = null;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        "Invalid tour package ID"
      );
    }

    const tourPackage = await TourPackage.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!tourPackage) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        "Tour package not found"
      );
    }

    const {
      packageName,
      destination,
      description,
      duration,
      isActive,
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

    if (isActive !== undefined) {
      tourPackage.isActive =
        isActive === true || isActive === "true";
    }

    if (req.body.availableCars !== undefined) {
      let availableCars;

      try {
        availableCars = parseAvailableCars(
          req.body.availableCars
        );
      } catch {
        return sendError(
          res,
          HTTP_STATUS.BAD_REQUEST,
          "availableCars must contain valid JSON"
        );
      }

      const validation = await validateAvailableCars(
        availableCars
      );

      if (!validation.valid) {
        return sendError(
          res,
          HTTP_STATUS.BAD_REQUEST,
          validation.message
        );
      }

      tourPackage.availableCars = validation.data;
    }

    let oldFileId = null;

    if (req.file) {
      const extension = req.file.mimetype.split("/")[1];

      const result = await imagekit.upload({
        file: req.file.buffer,
        fileName: `tour-package-${Date.now()}.${extension}`,
        folder: "/nextride/tour-packages",
      });

      uploadedFileId = result.fileId;
      oldFileId = tourPackage.image.fileId;

      tourPackage.image = {
        url: result.url,
        fileId: result.fileId,
      };
    }

    await tourPackage.save();

    if (oldFileId) {
      await imagekit.deleteFile(oldFileId).catch(() => {});
    }

    return sendResponse(
      res,
      HTTP_STATUS.OK,
      "Tour package updated successfully",
      tourPackage
    );
  } catch (error) {
    if (uploadedFileId) {
      await imagekit.deleteFile(uploadedFileId).catch(() => {});
    }

    next(error);
  }
};

// Admin: Soft Delete Tour Package
export const deleteTourPackage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        "Invalid tour package ID"
      );
    }

    const tourPackage = await TourPackage.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!tourPackage) {
      return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        "Tour package not found"
      );
    }

    tourPackage.isDeleted = true;
    await tourPackage.save();

    return sendResponse(
      res,
      HTTP_STATUS.OK,
      "Tour package deleted successfully",
      null
    );
  } catch (error) {
    next(error);
  }
};