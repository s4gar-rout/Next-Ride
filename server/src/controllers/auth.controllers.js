
import User from '../models/user.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';

export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        // Check existing user
        const existingUser = await User.findOne({
            $or: [{ email }, { phone }]
        });

        if (existingUser) {
            return sendResponse(
                res,
                HTTP_STATUS.CONFLICT,
                'Email or phone already registered',
                null,
                false
            );
        }

        // Create new user
        const user = await User.create({
            name,
            email,
            password,
            phone
        });

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'User registered successfully',
            {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        );

    } catch (error) {
        next(error);
    }
};
