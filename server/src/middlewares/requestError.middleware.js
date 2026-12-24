import multer from 'multer';

export const requestErrorMiddleware = (error, req, res, next) => {
    // Express JSON / URL-encoded body too large
    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            message: 'Request payload is too large',
            errors: null
        });
    }

    // Multer upload errors
    if (error instanceof multer.MulterError) {
        const messages = {
            LIMIT_FILE_SIZE: 'Uploaded file exceeds the 5 MB size limit',
            LIMIT_FILE_COUNT: 'Too many files uploaded',
            LIMIT_UNEXPECTED_FILE: 'Unexpected file field',
            LIMIT_FIELD_COUNT: 'Too many text fields',
            LIMIT_FIELD_VALUE: 'Text field exceeds the allowed size',
            LIMIT_PART_COUNT: 'Too many multipart form parts'
        };

        const isSizeError = error.code === 'LIMIT_FILE_SIZE';

        return res.status(isSizeError ? 413 : 400).json({
            success: false,
            message: messages[error.code] || 'File upload failed',
            errors: null
        });
    }

    next(error);
};