import express from 'express';

import {
    createLocalPackage,
    getAllLocalPackages,
    getLocalPackageById,
} from '../controllers/localPackage.controller.js';

import {
    createLocalPackageValidator
} from '../validators/localPackage.validators.js';

import { validate } from '../middlewares/validate.middleware.js';


import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

// Admin: Create Local Package
router.post(
    '/',
    verifyToken,
    authorizeRoles('admin'),
    createLocalPackageValidator,
    validate,
    createLocalPackage
);



router.get('/', getAllLocalPackages);


router.get('/:id', getLocalPackageById);

export default router;