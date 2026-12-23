
    import User from '../models/user.model.js';
    import jwt from 'jsonwebtoken';

    import { configs } from '../config/env.js';
    import { HTTP_STATUS } from '../constants/httpStatus.js';
    import { sendResponse } from '../utils/ApiResponse.js';
    import { sendError } from '../utils/ApiError.js';
    import {
        generateAccessToken,
        generateRefreshToken,
        hashRefreshToken
    } from "../utils/token.utils.js";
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
    } from "../services/passwordReset.service.js";



    import { sendPasswordResetOTPEmail } from "../services/email.service.js";

    import { generateOTP } from "../utils/otp.utils.js";
    import { hashOTP, verifyOTP } from "../utils/crypto.utils.js";

    // Cookie options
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

    // Login User
    export const loginUser = async (req, res, next) => {
        try {
            const { phone, password } = req.body;

            // Find user
            const user = await User.findOne({ phone })
                .select('+password');

            if (!user) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid phone number or password'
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
                    'Invalid phone number or password'
                );
            }

            // Generate tokens
            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            // Store refresh token hash
            user.refreshTokenHash = hashRefreshToken(refreshToken);
            await user.save({ validateBeforeSave: false });

            // Set cookies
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
                    role: user.role
                }
            );

        } catch (error) {
            next(error);
        }
    };

    // Refresh Access Token
    export const refreshAccessToken = async (req, res, next) => {
        try {
            // Get refresh token from cookie
            const refreshToken = req.cookies?.refreshToken;

            if (!refreshToken) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Refresh token not found'
                );
            }

            // Verify refresh token
            const decoded = jwt.verify(
                refreshToken,
                configs.REFRESH_TOKEN_SECRET
            );

            // Find user and stored refresh token hash
            const user = await User.findById(decoded.id)
                .select('+refreshTokenHash');

            if (
                !user ||
                !user.isActive ||
                !user.emailVerified ||
                !user.refreshTokenHash
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid refresh token'
                );
            }

            // Compare refresh token hash
            const tokenHash = hashRefreshToken(refreshToken);

            if (tokenHash !== user.refreshTokenHash) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Refresh token is invalid or revoked'
                );
            }

            // Generate new tokens
            const newAccessToken = generateAccessToken(user);
            const newRefreshToken = generateRefreshToken(user);

            // Rotate refresh token hash
            user.refreshTokenHash = hashRefreshToken(newRefreshToken);

            await user.save({ validateBeforeSave: false });

            // Set new cookies
            setAuthCookies(res, newAccessToken, newRefreshToken);

            return sendResponse(
                res,
                HTTP_STATUS.OK,
                'Token refreshed successfully'
            );

        } catch (error) {
            if (
                error.name === 'JsonWebTokenError' ||
                error.name === 'TokenExpiredError'
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid or expired refresh token'
                );
            }

            next(error);
        }
    };

    // Logout User
    export const logoutUser = async (req, res, next) => {
        try {
            // Get refresh token from cookie
            const refreshToken = req.cookies?.refreshToken;

            if (!refreshToken) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Refresh token not found'
                );
            }

            // Verify refresh token
            const decoded = jwt.verify(
                refreshToken,
                configs.REFRESH_TOKEN_SECRET
            );

            // Find user
            const user = await User.findById(decoded.id)
                .select('+refreshTokenHash');

            if (!user || !user.refreshTokenHash) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid refresh token'
                );
            }

            // Compare refresh token hash
            const tokenHash = hashRefreshToken(refreshToken);

            if (tokenHash !== user.refreshTokenHash) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid or revoked refresh token'
                );
            }

            // Remove refresh token hash
            user.refreshTokenHash = undefined;

            await user.save({ validateBeforeSave: false });

            // Clear authentication cookies
            res.clearCookie('accessToken', cookieOptions);
            res.clearCookie('refreshToken', cookieOptions);

            return sendResponse(
                res,
                HTTP_STATUS.OK,
                'Logout successful'
            );

        } catch (error) {
            if (
                error.name === 'JsonWebTokenError' ||
                error.name === 'TokenExpiredError'
            ) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Invalid or expired refresh token'
                );
            }

            next(error);
        }
    };

    // Change Password
    export const changePassword = async (req, res, next) => {
        try {
            const { currentPassword, newPassword } = req.body;

            // Find logged-in user
            const user = await User.findById(req.user.id)
                .select('+password +refreshTokenHash');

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

            // Update password
            user.password = newPassword;

            // Revoke refresh session
            user.refreshTokenHash = undefined;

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

    // Update Profile
  
// Update Profile - name and profile image only
export const updateProfile = async (req, res, next) => {
    try {
        const { name, email, phone } = req.body;

        // Email and phone cannot be changed through profile update
        if (email !== undefined || phone !== undefined) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Email and phone number cannot be changed through profile update'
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
            user.name = name;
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
                console.error(
                    'Old profile image deletion failed:',
                    error
                );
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
                    profileImage: user.profileImage
                }
            }
        );

    } catch (error) {
        next(error);
    }
};




    export const forgotPassword = async (req, res, next) => {
        const normalizedEmail = req.body.email.toLowerCase().trim();

        let cooldownAcquired = false;

        const genericMessage =
            "If an account exists with this email, a password reset OTP has been sent.";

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


    export const resetPassword = async (req, res, next) => {
        try {
            const { email, otp, newPassword } = req.body;

            const normalizedEmail = email.toLowerCase().trim();

            // 1. Get stored OTP hash
            const storedOTPHash =
                await getPasswordResetOTP(normalizedEmail);

            if (!storedOTPHash) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    "OTP is invalid or expired. Please request a new OTP."
                );
            }

            // 2. Verify submitted OTP
            const isValidOTP = verifyOTP(otp, storedOTPHash);

            if (!isValidOTP) {
                const attempts =
                    await incrementPasswordResetAttempts(normalizedEmail);

                if (attempts === -1 || attempts >= MAX_ATTEMPTS) {
                    await deletePasswordResetOTP(normalizedEmail);

                    return sendError(
                        res,
                        HTTP_STATUS.TOO_MANY_REQUESTS,
                        "Maximum OTP attempts reached. Please request a new OTP."
                    );
                }

                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    `Invalid OTP. ${MAX_ATTEMPTS - attempts} attempts remaining.`
                );
            }

            // 3. Find active verified user
            const user = await User.findOne({
                email: normalizedEmail,
                emailVerified: true,
                isActive: true
            }).select("+refreshTokenHash");

            if (!user) {
                await deletePasswordResetOTP(normalizedEmail);

                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    "Unable to reset password. Please request a new OTP."
                );
            }

            // 4. Atomically consume OTP to prevent reuse
            const consumed = await consumePasswordResetOTP(
                normalizedEmail,
                storedOTPHash
            );

            if (!consumed) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    "OTP is invalid, expired or already used."
                );
            }

            // 5. Update password and revoke refresh token
            user.password = newPassword;
            user.refreshTokenHash = undefined;

            await user.save();

            // 6. Clear authentication cookies
            res.clearCookie("accessToken", cookieOptions);
            res.clearCookie("refreshToken", cookieOptions);

            await clearPasswordResetCooldown(normalizedEmail);

            return sendResponse(
                res,
                HTTP_STATUS.OK,
                "Password reset successfully. Please login with your new password."
            );

        } catch (error) {
            next(error);
        }
    };
