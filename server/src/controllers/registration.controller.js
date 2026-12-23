
import User from '../models/user.model.js';

import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

import { generateOTP } from '../utils/otp.utils.js';
import { hashOTP, verifyOTP } from '../utils/crypto.utils.js';

import {
    storeOTP,
    getOTP,
    incrementOTPAttempts,
    getOTPAttempts,
    canResendOTP,
    startResendCooldown,
    resetOTPAttempts,
    deleteOTPCode,
    deleteOTP,
    MAX_ATTEMPTS
} from '../services/otp.service.js';

import {
    storePendingRegistration,
    getPendingRegistration,
    deletePendingRegistration
} from '../services/pendingAuth.service.js';

import { sendOTPEmail } from '../services/email.service.js';
import {
    generateAccessToken,
    generateRefreshToken,
      hashRefreshToken
} from "../utils/token.utils.js";


// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
};

// Set authentication cookies
const setAuthCookies = (res, accessToken, refreshToken) => {
    res.cookie('accessToken', accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });

    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};

// Register User - Send OTP
export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { phone }
            ]
        });

        if (existingUser) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Email or phone already registered'
            );
        }

        const allowed = await canResendOTP(normalizedEmail);

        if (!allowed) {
            return sendError(
                res,
                HTTP_STATUS.TOO_MANY_REQUESTS,
                'Please wait 60 seconds before requesting another OTP'
            );
        }

        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        await storePendingRegistration({
            name,
            email: normalizedEmail,
            password,
            phone
        });

        await storeOTP(normalizedEmail, otpHash);

        try {
            await sendOTPEmail(normalizedEmail, otp);
            await startResendCooldown(normalizedEmail);
        } catch (error) {
            await deleteOTPCode(normalizedEmail);
            await deletePendingRegistration(normalizedEmail);
            throw error;
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'OTP sent successfully. Please verify your email.'
        );

    } catch (error) {
        next(error);
    }
};

// Resend Registration OTP
export const resendRegistrationOTP = async (req, res, next) => {
    try {
        const { email } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        // Check pending registration
        const pendingUser =
            await getPendingRegistration(normalizedEmail);

        if (!pendingUser) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Registration session expired. Please register again.'
            );
        }

        // Check if user is already registered
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            await deleteOTP(normalizedEmail);
            await deletePendingRegistration(normalizedEmail);

            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Email is already registered'
            );
        }

        // Check 60-second cooldown
        const allowed = await canResendOTP(normalizedEmail);

        if (!allowed) {
            return sendError(
                res,
                HTTP_STATUS.TOO_MANY_REQUESTS,
                'Please wait 60 seconds before requesting another OTP'
            );
        }

        // Generate new OTP
        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        // Replace old OTP
        await storeOTP(normalizedEmail, otpHash);

        // Reset incorrect attempts
        await resetOTPAttempts(normalizedEmail);

        try {
            // Send new OTP email
            await sendOTPEmail(normalizedEmail, otp);

            // Start new cooldown
            await startResendCooldown(normalizedEmail);

        } catch (error) {
            await deleteOTPCode(normalizedEmail);
            throw error;
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'A new OTP has been sent to your email.'
        );

    } catch (error) {
        next(error);
    }
};

// Verify Registration OTP
export const verifyRegistrationOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        const storedOTPHash = await getOTP(normalizedEmail);

        if (!storedOTPHash) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'OTP is invalid or expired. Please register again.'
            );
        }

        const attempts = await getOTPAttempts(normalizedEmail);

        if (attempts >= MAX_ATTEMPTS) {
            await deleteOTP(normalizedEmail);
            await deletePendingRegistration(normalizedEmail);

            return sendError(
                res,
                HTTP_STATUS.TOO_MANY_REQUESTS,
                'Maximum OTP attempts reached. Please register again.'
            );
        }

        const isValidOTP = verifyOTP(otp, storedOTPHash);

        if (!isValidOTP) {
            const updatedAttempts =
                await incrementOTPAttempts(normalizedEmail);

            if (updatedAttempts >= MAX_ATTEMPTS) {
                await deleteOTP(normalizedEmail);
                await deletePendingRegistration(normalizedEmail);

                return sendError(
                    res,
                    HTTP_STATUS.TOO_MANY_REQUESTS,
                    'Maximum OTP attempts reached. Please register again.'
                );
            }

            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                `Invalid OTP. ${MAX_ATTEMPTS - updatedAttempts} attempts remaining.`
            );
        }

        const pendingUser =
            await getPendingRegistration(normalizedEmail);

        if (!pendingUser) {
            await deleteOTP(normalizedEmail);

            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Registration session expired. Please register again.'
            );
        }

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { phone: pendingUser.phone }
            ]
        });

        if (existingUser) {
            await deleteOTP(normalizedEmail);
            await deletePendingRegistration(normalizedEmail);

            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Email or phone already registered'
            );
        }

        const user = new User({
            name: pendingUser.name,
            email: normalizedEmail,
            password: pendingUser.passwordHash,
            phone: pendingUser.phone,
            emailVerified: true,
            emailVerifiedAt: new Date()
        });

        user.$locals.passwordAlreadyHashed = true;

        await user.save();

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshTokenHash = hashRefreshToken(refreshToken);

        await user.save({ validateBeforeSave: false });

        setAuthCookies(res, accessToken, refreshToken);

        await deleteOTP(normalizedEmail);
        await deletePendingRegistration(normalizedEmail);

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Email verified and registration successful',
            {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    emailVerified: user.emailVerified
                }
            }
        );

    } catch (error) {
        next(error);
    }
};
