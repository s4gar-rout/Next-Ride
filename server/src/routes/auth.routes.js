
import { Router } from 'express';

import {
    registerValidator,
    verifyOTPValidator,
    resendOTPValidator,
    loginValidator,
    changePasswordValidator,
    updateProfileValidator,forgotPasswordValidator,
    resetPasswordValidator
    
} from '../validators/auth.validators.js';

import { validate } from '../middlewares/validate.middleware.js';

import {
    loginUser,
    getMe,
    refreshAccessToken,
    logoutUser,
    changePassword,
    updateProfile,forgotPassword,
    resetPassword
    
} from '../controllers/auth.controllers.js';

import {
    registerUser,
    verifyRegistrationOTP,
    resendRegistrationOTP
} from '../controllers/registration.controller.js';

import { verifyToken } from '../middlewares/auth.middlewares.js';
import { uploadProfileImage } from '../middlewares/upload.middleware.js';

const router = Router();

// Register - Send OTP
router.post(
    '/register',
    registerValidator,
    validate,
    registerUser
);

// Verify registration OTP
router.post(
    '/verify-otp',
    verifyOTPValidator,
    validate,
    verifyRegistrationOTP
);

// Resend registration OTP
router.post(
    '/resend-otp',
    resendOTPValidator,
    validate,
    resendRegistrationOTP
);

// Login
router.post(
    '/login',
    loginValidator,
    validate,
    loginUser
);

// Get logged-in user
router.get(
    '/me',
    verifyToken,
    getMe
);

// Refresh access token
router.post(
    '/refresh-token',
    refreshAccessToken
);

// Logout
router.post(
    '/logout',
    logoutUser
);

// Change password
router.patch(
    '/change-password',
    verifyToken,
    changePasswordValidator,
    validate,
    changePassword
);

// Update profile
router.patch(
    '/profile',
    verifyToken,
    uploadProfileImage,
    updateProfileValidator,
    validate,
    updateProfile
);



router.post(
    "/forgot-password",
    forgotPasswordValidator,
    validate,
    forgotPassword
);

router.post(
    "/reset-password",
    resetPasswordValidator,
    validate,
    resetPassword
);

export default router;
