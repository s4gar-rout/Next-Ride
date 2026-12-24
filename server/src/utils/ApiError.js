export const sendError = (
    res,
    statusCode,
    message,
    errors = null
) => {
    return res.status(statusCode).json({
        success: false,
        message,
        errors
    });
};