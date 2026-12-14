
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
} from '../utils/Token.Utils.js';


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


// Register User
export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        // Check existing user
        const existingUser = await User.findOne({
            $or: [{ email }, { phone }]
        });

        if (existingUser) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'Email or phone already registered'
            );
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            phone
        });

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
            HTTP_STATUS.CREATED,
            'User registered successfully',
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

        if (!user || !user.isActive || !user.refreshTokenHash) {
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


//Logout User


export const logoutUser = async (req, res, next) => {
    try {
        // 1. Get refresh token from cookie
        const refreshToken = req.cookies.refreshToken

        if (!refreshToken) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Refresh token not found'
            );
        }


        // 2. Verify refresh token
        const decoded = jwt.verify(
            refreshToken,
            configs.REFRESH_TOKEN_SECRET
        );

        // 3. Find user
        const user = await User.findById(decoded.id)
            .select('+refreshTokenHash');

        if (!user || !user.refreshTokenHash) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Invalid refresh token'
            );
        }



        // 4. Compare refresh token hash
        const tokenHash = hashRefreshToken(refreshToken);

        if (tokenHash !== user.refreshTokenHash) {
            return sendError(
                res,
                HTTP_STATUS.UNAUTHORIZED,
                'Invalid or revoked refresh token'
            );
        }


        // 5. Remove refresh token hash
        user.refreshTokenHash = undefined;
        await user.save({ validateBeforeSave: false });




        // 6. Clear authentication cookies
        res.clearCookie('accessToken', cookieOptions);
        res.clearCookie('refreshToken', cookieOptions);



        // 7. Send response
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

}