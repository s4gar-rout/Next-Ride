import { Router } from 'express';
import { 
    registerValidator,
    loginValidator,
    changePasswordValidator,
    updateProfileValidator
 } from '../validators/auth.validators.js';
import { validate } from '../middlewares/validate.middleware.js';
import { 
    registerUser,
    loginUser, 
    getMe, 
    refreshAccessToken,
    logoutUser,
    changePassword,
    updateProfile
 } from '../controllers/auth.controllers.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { uploadProfileImage } from '../middlewares/upload.middleware.js';


const router = Router();

router.post(
    '/register',
    registerValidator,
    validate,
    registerUser
);


router.post(
    '/login',
    loginValidator,
    validate,
    loginUser
);

router.get(
    '/me',
    verifyToken,
    getMe
);


router.post(
    '/refresh-token', 
    refreshAccessToken
);


router.post(
    '/logout',
    logoutUser
)


router.patch(
    '/change-password',
    verifyToken,
    changePasswordValidator,
    validate,
    changePassword
);

router.patch(
    '/profile',
    verifyToken,
    uploadProfileImage,
    updateProfileValidator,
    validate,
    updateProfile
);


export default router;