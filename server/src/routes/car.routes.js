import { Router } from 'express';
import { 
    createCar,
    getAllCars,
    getCarById,
    updateCar,
    deleteCar
} from '../controllers/car.controllers.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createCarValidator,updateCarValidator } from '../validators/car.validators.js';
import { uploadCarImages } from '../middlewares/upload.middleware.js';

const router = Router();


router.post(
    '/',
    verifyToken,
    authorizeRoles('admin'),
    uploadCarImages,
    createCarValidator,
    validate,
    createCar
);

router.get(
    '/',
    getAllCars
);


router.get('/:id', getCarById);


router.patch(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    uploadCarImages,
    updateCarValidator,
    validate,
    updateCar
);


router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    deleteCar
);

export default router;