
import express from 'express';
import { createTourPackage,getAllTourPackages,getTourPackageById,updateTourPackage ,deleteTourPackage} from '../controllers/tourPackage.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { uploadTourPackageImage } from '../middlewares/upload.middleware.js';
import { createTourPackageValidator,updateTourPackageValidator } from '../validators/tourPackage.validators.js';
import { validate } from '../middlewares/validate.middleware.js';
const router = express.Router();



router.post(
    '/',
    verifyToken,
    authorizeRoles('admin'),
    uploadTourPackageImage,
    createTourPackageValidator,
    validate,
    createTourPackage
);



router.get('/', getAllTourPackages);

router.get('/:id', getTourPackageById);

router.patch(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    uploadTourPackageImage,
    updateTourPackageValidator,
    validate,
    updateTourPackage
);


router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    deleteTourPackage
);
export default router;  
