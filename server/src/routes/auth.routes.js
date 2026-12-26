import { Router } from 'express';

import {
    registerValidator,
    verifyOTPValidator,
    resendOTPValidator,
    loginValidator,
    changePasswordValidator,
    updateProfileValidator,
    forgotPasswordValidator,
    resetPasswordValidator
} from '../validators/auth.validators.js';

import { validate } from '../middlewares/validate.middleware.js';
import { authRateLimit } from '../middlewares/authRateLimit.middleware.js';

import {
    loginUser,
    getMe,
    refreshAccessToken,
    logoutUser,
    changePassword,
    updateProfile,
    forgotPassword,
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

// Registration - Send OTP
router.post(
    '/register',
    registerValidator,
    validate,
    authRateLimit({
        name: 'register',
        maxAttempts: 5,
        windowSeconds: 15 * 60,
        identityField: 'email'
    }),
    registerUser
);

// Verify registration OTP
router.post(
    '/verify-otp',
    verifyOTPValidator,
    validate,
    authRateLimit({
        name: 'verify-otp',
        maxAttempts: 5,
        windowSeconds: 10 * 60,
        identityField: 'email'
    }),
    verifyRegistrationOTP
);

// Resend registration OTP
router.post(
    '/resend-otp',
    resendOTPValidator,
    validate,
    authRateLimit({
        name: 'resend-otp',
        maxAttempts: 3,
        windowSeconds: 15 * 60,
        identityField: 'email'
    }),
    resendRegistrationOTP
);

// Login
router.post(
    '/login',
    loginValidator,
    validate,
    authRateLimit({
        name: 'login',
        maxAttempts: 10,
        windowSeconds: 15 * 60,
        identityField: 'identifier'
    }),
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

// Forgot password
router.post(
    '/forgot-password',
    forgotPasswordValidator,
    validate,
    authRateLimit({
        name: 'forgot-password',
        maxAttempts: 3,
        windowSeconds: 15 * 60,
        identityField: 'email'
    }),
    forgotPassword
);

// Reset password
router.post(
    '/reset-password',
    resetPasswordValidator,
    validate,
    authRateLimit({
        name: 'reset-password',
        maxAttempts: 5,
        windowSeconds: 15 * 60,
        identityField: 'email'
    }),
    resetPassword
);

export default router;