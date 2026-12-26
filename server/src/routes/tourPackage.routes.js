import express from "express";

import {
  createTourPackage,
  getAllTourPackages,
  getTourPackageById,
  updateTourPackage,
  deleteTourPackage,
} from "../controllers/tourPackage.controller.js";

import {
  createTourPackageValidator,
  updateTourPackageValidator,
  tourPackageIdValidator,
} from "../validators/tourPackage.validators.js";

import { verifyToken } from "../middlewares/auth.middlewares.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { uploadTourPackageImage } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

// Admin: Create Tour Package
router.post(
  "/",
  verifyToken,
  authorizeRoles("admin"),
  uploadTourPackageImage,
  createTourPackageValidator,
  validate,
  createTourPackage
);

// Public: Get All Active Tour Packages
router.get("/", getAllTourPackages);

// Public: Get Single Active Tour Package
router.get(
  "/:id",
  tourPackageIdValidator,
  validate,
  getTourPackageById
);

// Admin: Update Tour Package
router.patch(
  "/:id",
  verifyToken,
  authorizeRoles("admin"),
  uploadTourPackageImage,
  tourPackageIdValidator,
  updateTourPackageValidator,
  validate,
  updateTourPackage
);

// Admin: Soft Delete Tour Package
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("admin"),
  tourPackageIdValidator,
  validate,
  deleteTourPackage
);

export default router;