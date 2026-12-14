
import User from '../models/user.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

import {
    generateAccessToken,
    generateRefreshToken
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
        maxAge: 15 * 60 * 1000 // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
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


        // Save tokens in cookies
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
                },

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
        const user = await User.findOne({ phone }).select('+password');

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


        // Save tokens in cookies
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
                },

            }
        );

    } catch (error) {
        next(error);
    }
};


//GetMe

export const getMe = async (req, res, next) => {

    try {
        //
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
            { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
        );

    } catch (error) {
        next(error);

    }

}
