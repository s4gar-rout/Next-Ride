export const sendResponse = (res, statusCode, message, data = null, success = true) => {
    res.status(statusCode).json({
        success,
        message,
        data
    });
};