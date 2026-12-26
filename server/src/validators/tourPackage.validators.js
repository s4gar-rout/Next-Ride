import { body, param } from "express-validator";

const validateAvailableCars = (value) => {
  let cars = value;

  if (typeof cars === "string") {
    try {
      cars = JSON.parse(cars);
    } catch {
      throw new Error("availableCars must contain valid JSON");
    }
  }

  if (!Array.isArray(cars) || cars.length === 0) {
    throw new Error("At least one available car is required");
  }

  const seenIds = new Set();

  for (const item of cars) {
    if (
      !item ||
      typeof item !== "object" ||
      !/^[a-f\d]{24}$/i.test(String(item.car || ""))
    ) {
      throw new Error("Every available car must have a valid car ID");
    }

    const carId = String(item.car).toLowerCase();

    if (seenIds.has(carId)) {
      throw new Error("Duplicate cars are not allowed");
    }

    seenIds.add(carId);

    if (
      item.packagePrice === undefined ||
      item.packagePrice === null ||
      item.packagePrice === "" ||
      !Number.isFinite(Number(item.packagePrice)) ||
      Number(item.packagePrice) < 0
    ) {
      throw new Error(
        "Every car must have a valid non-negative package price"
      );
    }
  }

  return true;
};

export const createTourPackageValidator = [
  body("packageName")
    .trim()
    .notEmpty()
    .withMessage("Package name is required")
    .isLength({ max: 100 })
    .withMessage("Package name cannot exceed 100 characters"),

  body("destination")
    .trim()
    .notEmpty()
    .withMessage("Destination is required"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required"),

  body("duration")
    .trim()
    .notEmpty()
    .withMessage("Duration is required"),

  body("availableCars").custom(validateAvailableCars),
];

export const updateTourPackageValidator = [
  body("packageName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Package name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Package name cannot exceed 100 characters"),

  body("destination")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Destination cannot be empty"),

  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty"),

  body("duration")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Duration cannot be empty"),

  body("availableCars")
    .optional()
    .custom(validateAvailableCars),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean"),
];

export const tourPackageIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid tour package ID"),
];