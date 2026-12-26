
import User from '../models/user.model.js';

import { configs } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

import { generateOTP } from '../utils/Otp.utils.js';
import { hashOTP, verifyOTP } from '../utils/crypto.utils.js';

import {
    storeOTP,
    getOTP,
    incrementOTPAttempts,
    getOTPAttempts,
    startResendCooldown,
    clearResendCooldown,
    resetOTPAttempts,
    deleteOTPCode,
    deleteOTP,
    MAX_ATTEMPTS
} from '../services/otp.service.js';

import {
    storePendingRegistration,
    getPendingRegistration,
    deletePendingRegistration,
    refreshPendingRegistrationTTL
} from '../services/pendingAuth.service.js';

import { sendOTPEmail } from '../services/email.service.js';
import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} from "../utils/Token.utils.js";


// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: configs.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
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

// Register User
export const registerUser = async (req, res, next) => {
    const { name, email, password, phone } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    try {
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

        // Atomically acquire cooldown
        const allowed = await startResendCooldown(normalizedEmail);

        if (!allowed) {
            return sendError(
                res,
                HTTP_STATUS.TOO_MANY_REQUESTS,
                'Please wait 60 seconds before requesting another OTP'
            );
        }

        try {
            const otp = generateOTP();
            const otpHash = hashOTP(otp);

            await storePendingRegistration({
                name,
                email: normalizedEmail,
                password,
                phone
            });

            await storeOTP(normalizedEmail, otpHash);

            await sendOTPEmail(normalizedEmail, otp);

            return sendResponse(
                res,
                HTTP_STATUS.OK,
                'OTP sent successfully. Please verify your email.'
            );

        } catch (error) {
            await deleteOTP(normalizedEmail);
            await deletePendingRegistration(normalizedEmail);
            await clearResendCooldown(normalizedEmail);
            throw error;
        }

    } catch (error) {
        next(error);
    }
};

// Resend Registration OTP

export const resendRegistrationOTP = async (req, res, next) => {
    const normalizedEmail = req.body.email.toLowerCase().trim();

    let cooldownAcquired = false;

    try {
        // 1. Verify pending registration
        const pendingUser =
            await getPendingRegistration(normalizedEmail);

        if (!pendingUser) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                "Registration session expired. Please register again."
            );
        }

        // 2. Check duplicate email or phone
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
                "Email or phone already registered."
            );
        }

        // 3. Acquire resend cooldown atomically
        cooldownAcquired =
            await startResendCooldown(normalizedEmail);

        if (!cooldownAcquired) {
            return sendError(
                res,
                HTTP_STATUS.TOO_MANY_REQUESTS,
                "Please wait 60 seconds before requesting another OTP."
            );
        }

        // 4. Generate new OTP
        const otp = generateOTP();
        const newOTPHash = hashOTP(otp);

        // 5. Preserve previous OTP and attempt count
        const previousOTPHash = await getOTP(normalizedEmail);
        const previousAttempts = await getOTPAttempts(normalizedEmail);

        if (!previousOTPHash) {
            if (cooldownAcquired) {
                await clearResendCooldown(normalizedEmail);
                cooldownAcquired = false;
            }
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                "OTP expired. Please register again."
            );
        }

        // 6. Store new OTP and reset attempts
        await storeOTP(normalizedEmail, newOTPHash);
        await resetOTPAttempts(normalizedEmail);

        try {
            // 7. Send new OTP email
            await sendOTPEmail(normalizedEmail, otp);

            // 8. Refresh pending registration expiry
            const sessionExtended =
                await refreshPendingRegistrationTTL(normalizedEmail);

            if (!sessionExtended) {
                if (cooldownAcquired) {
                    await clearResendCooldown(normalizedEmail);
                    cooldownAcquired = false;
                }
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    "Registration session expired. Please register again."
                );
            }

        } catch (error) {
            // Restore previous OTP if email operation fails
            await storeOTP(normalizedEmail, previousOTPHash);

            if (previousAttempts > 0) {
                // Restore attempt count using Redis
                for (let i = 0; i < previousAttempts; i++) {
                    await incrementOTPAttempts(normalizedEmail);
                }
            } else {
                await resetOTPAttempts(normalizedEmail);
            }

            throw error;
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            "A new OTP has been sent to your email."
        );

    } catch (error) {
        if (cooldownAcquired) {
            await clearResendCooldown(normalizedEmail);
        }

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

            if (updatedAttempts === -1 || updatedAttempts >= MAX_ATTEMPTS) {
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
