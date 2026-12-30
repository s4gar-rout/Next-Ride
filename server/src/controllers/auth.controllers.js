
import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger.js';

import { configs } from '../config/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} from '../utils/Token.Utils.js';

import {
    uploadImage,
    deleteImage
} from '../utils/imagekit.utils.js';

import {
    storePasswordResetOTP,
    getPasswordResetOTP,
    incrementPasswordResetAttempts,
    consumePasswordResetOTP,
    startPasswordResetCooldown,
    clearPasswordResetCooldown,
    deletePasswordResetOTP,
    MAX_ATTEMPTS,
    resetPasswordResetAttempts
} from '../services/passwordReset.service.js';

import { sendPasswordResetOTPEmail } from '../services/email.service.js';

import { generateOTP } from '../utils/Otp.utils.js';
import { hashOTP, verifyOTP } from '../utils/crypto.utils.js';

// Cookie options
const isProduction = configs.NODE_ENV === 'production';

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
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

// Login User
// Login User
export const loginUser = async (req, res, next) => {
    try {
        const { identifier, password } = req.body;

        const normalizedIdentifier = identifier.trim();

        // Determine whether the user entered an email or phone number
        const userQuery = normalizedIdentifier.includes('@')
            ? { email: normalizedIdentifier.toLowerCase() }
            : { phone: normalizedIdentifier };

        // Find user and explicitly select hidden fields
        const user = await User.findOne(userQuery)
            .select('+password +tokenVersion');

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Invalid email/phone number or password'
            );
        }

        // Check account status
        if (!user.isActive) {
            return sendError(
                res,
                HTTP_STATUS.FORBIDDEN,
                'Your account is inactive'
            );
        }

        // Check email verification
        if (!user.emailVerified) {
            return sendError(
                res,
                HTTP_STATUS.FORBIDDEN,
                'Please verify your email before logging in'
            );
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Invalid email/phone number or password'
            );
        }

        // Generate authentication tokens
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        // Store refresh token hash
        user.refreshTokenHash = hashRefreshToken(refreshToken);

        await user.save({ validateBeforeSave: false });

        // Set authentication cookies
        setAuthCookies(res, accessToken, refreshToken);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Login successful',
            {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                }
            }
        );

    } catch (error) {
        next(error);
    }
};

// Get Logged-in User
export const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'User not found'
            );
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'User profile fetched successfully',
            {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                createdAt: user.createdAt
            }
        );

    } catch (error) {
        next(error);
    }
};

// Refresh Access Token
export const refreshAccessToken = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Refresh token not found'
            );
        }

        let decoded;

        try {
            decoded = jwt.verify(
                refreshToken,
                configs.REFRESH_TOKEN_SECRET
            );

        } catch (error) {
            if (
                error.name === 'JsonWebTokenError' ||
                error.name === 'TokenExpiredError' ||
                error.name === 'NotBeforeError'
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid or expired refresh token'
                );
            }

            throw error;
        }

        const tokenHash = hashRefreshToken(refreshToken);

        const newRefreshToken = generateRefreshToken({
            _id: decoded.id
        });

        // Atomic comparison and rotation
        const user = await User.findOneAndUpdate(
            {
                _id: decoded.id,
                refreshTokenHash: tokenHash,
                isActive: true,
                emailVerified: true
            },
            {
                $set: {
                    refreshTokenHash: hashRefreshToken(newRefreshToken)
                }
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        ).select('_id role +tokenVersion');

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Refresh token is invalid or revoked'
            );
        }

        // Generate access token with the actual tokenVersion
        const newAccessToken = generateAccessToken(user);

        setAuthCookies(
            res,
            newAccessToken,
            newRefreshToken
        );

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Token refreshed successfully'
        );

    } catch (error) {
        next(error);
    }
};

// Logout User
export const logoutUser = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        // Always clear browser authentication cookies
        res.clearCookie('accessToken', cookieOptions);
        res.clearCookie('refreshToken', cookieOptions);

        if (refreshToken) {
            try {
                const decoded = jwt.verify(
                    refreshToken,
                    configs.REFRESH_TOKEN_SECRET
                );

                const tokenHash = hashRefreshToken(refreshToken);

                // Revoke only if this exact token is currently stored
                await User.findOneAndUpdate(
                    {
                        _id: decoded.id,
                        refreshTokenHash: tokenHash
                    },
                    {
                        $unset: {
                            refreshTokenHash: 1
                        },
                        $inc: {
                            tokenVersion: 1
                        }
                    }
                );

            } catch (error) {
                if (
                    error.name !== 'JsonWebTokenError' &&
                    error.name !== 'TokenExpiredError' &&
                    error.name !== 'NotBeforeError'
                ) {
                    throw error;
                }
            }
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Logout successful'
        );

    } catch (error) {
        next(error);
    }
};

// Change Password
export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Find logged-in user
        const user = await User.findById(req.user.id)
            .select('+password +refreshTokenHash +tokenVersion');

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'User not found'
            );
        }

        // Verify current password
        const isPasswordValid = await user.comparePassword(
            currentPassword
        );

        if (!isPasswordValid) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Current password is incorrect'
            );
        }

        // Prevent reusing the same password
        const isSamePassword = await user.comparePassword(
            newPassword
        );

        if (isSamePassword) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'New password must be different from current password'
            );
        }

        user.password = newPassword;
        user.refreshTokenHash = undefined;
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;

        // bcrypt pre-save hook will hash new password
        await user.save();

        // Clear authentication cookies
        res.clearCookie('accessToken', cookieOptions);
        res.clearCookie('refreshToken', cookieOptions);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Password changed successfully. Please login again.'
        );

    } catch (error) {
        next(error);
    }
};

// Update Profile - name, phone, and profile image only (email is read-only)
export const updateProfile = async (req, res, next) => {
    try {
        const { name, email, phone } = req.body;

        // Email cannot be changed through profile update
        if (email !== undefined) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Email cannot be changed through profile update'
            );
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'User not found'
            );
        }

        if (name !== undefined) {
            user.name = name.trim();
        }

        if (phone !== undefined) {
            const normalizedPhone = phone.trim();

            if (normalizedPhone !== user.phone) {
                const existingPhoneUser = await User.exists({
                    phone: normalizedPhone,
                    _id: { $ne: req.user.id }
                });

                if (existingPhoneUser) {
                    return sendError(
                        res,
                        HTTP_STATUS.CONFLICT,
                        'Phone number is already registered with another account'
                    );
                }

                user.phone = normalizedPhone;
            }
        }

        let newImage = null;
        const oldImageFileId = user.profileImage?.fileId;

        // Upload new profile image if provided
        if (req.file) {
            newImage = await uploadImage(req.file, user._id);

            user.profileImage = {
                url: newImage.url,
                fileId: newImage.fileId
            };
        }

        await user.save();

        // Delete old image after successful database save
        if (newImage && oldImageFileId) {
            try {
                await deleteImage(oldImageFileId);
            } catch (error) {
                logger.error('Old profile image deletion failed', {
                    message: error.message,
                });
            }
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Profile updated successfully',
            {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    profileImage: user.profileImage,
                    createdAt: user.createdAt
                }
            }
        );

    } catch (error) {
        next(error);
    }
};

// Forgot Password
export const forgotPassword = async (req, res, next) => {
    const normalizedEmail = req.body.email.toLowerCase().trim();

    let cooldownAcquired = false;

    const genericMessage =
        'If an account exists with this email, a password reset OTP has been sent.';

    try {
        const user = await User.findOne({
            email: normalizedEmail,
            emailVerified: true,
            isActive: true
        });

        // Prevent email enumeration
        if (!user) {
            return sendResponse(
                res,
                HTTP_STATUS.OK,
                genericMessage
            );
        }

        cooldownAcquired =
            await startPasswordResetCooldown(normalizedEmail);

        if (!cooldownAcquired) {
            return sendResponse(
                res,
                HTTP_STATUS.OK,
                genericMessage
            );
        }

        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        await resetPasswordResetAttempts(normalizedEmail);
        await storePasswordResetOTP(normalizedEmail, otpHash);
        await sendPasswordResetOTPEmail(normalizedEmail, otp);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            genericMessage
        );

    } catch (error) {
        try {
            await deletePasswordResetOTP(normalizedEmail);

            if (cooldownAcquired) {
                await clearPasswordResetCooldown(normalizedEmail);
            }

        } catch (cleanupError) {
            error.cleanupError = cleanupError;
        }

        next(error);
    }
};

// Reset Password
export const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, newPassword } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        // Get stored OTP hash
        const storedOTPHash =
            await getPasswordResetOTP(normalizedEmail);

        if (!storedOTPHash) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'OTP is invalid or expired. Please request a new OTP.'
            );
        }

        // Verify submitted OTP
        const isValidOTP = verifyOTP(otp, storedOTPHash);

        if (!isValidOTP) {
            const attempts =
                await incrementPasswordResetAttempts(normalizedEmail);

            if (attempts === -1 || attempts >= MAX_ATTEMPTS) {
                await deletePasswordResetOTP(normalizedEmail);

                return sendError(
                    res,
                    HTTP_STATUS.TOO_MANY_REQUESTS,
                    'Maximum OTP attempts reached. Please request a new OTP.'
                );
            }

            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                `Invalid OTP. ${MAX_ATTEMPTS - attempts} attempts remaining.`
            );
        }

        // Find active verified user
        const user = await User.findOne({
            email: normalizedEmail,
            emailVerified: true,
            isActive: true
        }).select('+refreshTokenHash +tokenVersion');

        if (!user) {
            await deletePasswordResetOTP(normalizedEmail);

            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Unable to reset password. Please request a new OTP.'
            );
        }

        // Atomically consume OTP to prevent reuse
        const consumed = await consumePasswordResetOTP(
            normalizedEmail,
            storedOTPHash
        );

        if (!consumed) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'OTP is invalid, expired or already used.'
            );
        }

        // Update password and revoke refresh token
        user.password = newPassword;
        user.refreshTokenHash = undefined;
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;

        await user.save();

        // Clear authentication cookies
        res.clearCookie('accessToken', cookieOptions);
        res.clearCookie('refreshToken', cookieOptions);

        await clearPasswordResetCooldown(normalizedEmail);

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Password reset successfully. Please login with your new password.'
        );

    } catch (error) {
        next(error);
    }
};
