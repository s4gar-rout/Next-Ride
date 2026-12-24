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
        fileSize: 5 * 1024 * 1024, // 5 MB per file
        files: 5,                  // Maximum 5 files
        fields: 20,                // Maximum 20 text fields
        fieldSize: 64 * 1024,      // 64 KB per text field
        parts: 25                  // Maximum total multipart parts
    },

    fileFilter: (req, file, cb) => {
        if (allowedMimeTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(
            new Error('Only JPEG, PNG and WebP images are allowed')
        );
    }
});

export const uploadProfileImage = upload.single('profileImage');

export const uploadCarImages = upload.array('images', 5);

export const uploadTourPackageImage = upload.single('image');