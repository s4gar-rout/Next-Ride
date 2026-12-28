
import multer from 'multer';

// Allowed image types
const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

const storage = multer.memoryStorage();

const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5,
        fields: 20,
        fieldSize: 64 * 1024,
        parts: 25
    },

    fileFilter: (req, file, cb) => {
        if (allowedMimeTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(
            new Error(
                'Only JPEG, PNG and WebP images are allowed'
            )
        );
    }
});

export const uploadProfileImage = upload.single('profileImage');

export const uploadCarImages = upload.array('images', 5);

export const uploadTourPackageImage = upload.single('image');

export const uploadLocalPackageImage = upload.single('image');

export const uploadIssueAttachment = upload.single('attachment');
