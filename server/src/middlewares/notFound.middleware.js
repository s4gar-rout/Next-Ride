import { HTTP_STATUS } from "../constants/httpStatus.js";
import { sendError } from "../utils/ApiError.js";

export const notFoundMiddleware = (req, res) => {
    return sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        "The requested resource was not found."
    );
};