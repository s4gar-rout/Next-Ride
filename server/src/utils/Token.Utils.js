
import jwt from 'jsonwebtoken';
import { configs } from '../config/env.js';

export const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        configs.JWT_SECRET,
        {
            expiresIn: configs.ACCESS_TOKEN_EXPIRE_IN
        }
    );
};

export const generateRefreshToken = (user) => {
    return jwt.sign(
        {
            id: user._id
        },
        configs.REFRESH_TOKEN_SECRET,
        {
            expiresIn: configs.REFRESH_TOKEN_EXPIRE_IN
        }
    );
};
