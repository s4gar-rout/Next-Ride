
import jwt from 'jsonwebtoken';
import { configs } from '../config/env.js';
import crypto from 'crypto';

export const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            tokenVersion: user.tokenVersion ?? 0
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


export const hashRefreshToken=(token)=>{
    return crypto.createHash('sha256').update(token).digest('hex');
}