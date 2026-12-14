import { Router } from 'express';
import { 
    registerValidator,
    loginValidator } from '../validators/auth.validators.js';
import { validate } from '../middlewares/validate.middleware.js';
import { 
    registerUser,
    loginUser, 
    getMe, 
    refreshAccessToken,
    logoutUser
 } from '../controllers/auth.controllers.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';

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




export default router;