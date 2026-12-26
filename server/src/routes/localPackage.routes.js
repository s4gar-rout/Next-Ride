
import express from 'express';

import {
    createLocalPackage,
    getAllLocalPackages,
    getAllLocalPackagesForAdmin,
    getLocalPackageById,
    updateLocalPackage,
    deleteLocalPackage
} from '../controllers/localPackage.controller.js';

import {
    createLocalPackageValidator,
    updateLocalPackageValidator,
    localPackageIdValidator
} from '../validators/localPackage.validators.js';

import { validate } from '../middlewares/validate.middleware.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

import {
    uploadLocalPackageImage
} from '../middlewares/upload.middleware.js';

const router = express.Router();

// ADMIN: Get All Packages (including inactive)
router.get(
    '/admin',
    verifyToken,
    authorizeRoles('admin'),
    getAllLocalPackagesForAdmin
);

// ADMIN: Create Local Package
router.post(
    '/',
    verifyToken,
    authorizeRoles('admin'),
    uploadLocalPackageImage,
    createLocalPackageValidator,
    validate,
    createLocalPackage
);

// PUBLIC: Get All Active Local Packages
router.get(
    '/',
    getAllLocalPackages
);

// ADMIN: Update Local Package
router.patch(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    uploadLocalPackageImage,
    updateLocalPackageValidator,
    validate,
    updateLocalPackage
);

// ADMIN: Delete Local Package (Soft Delete)
router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    localPackageIdValidator,
    validate,
    deleteLocalPackage
);

// PUBLIC: Get Single Local Package
router.get(
    '/:id',
    localPackageIdValidator,
    validate,
    getLocalPackageById
);

export default router;
