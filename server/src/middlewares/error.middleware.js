import { HTTP_STATUS } from "../constants/httpStatus.js";

export const errorMiddleware = (error, req, res, next) => {

    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;

    res.status(statusCode).json({
        success: false,
        message: error.message || "Internal Server Error"
    });

};
