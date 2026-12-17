
import multer from 'multer';

// Allowed image types
const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

// Multer configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    },
    fileFilter: (req, file, cb) => {
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, PNG and WebP images are allowed'));
        }
    }
});

export const uploadProfileImage = upload.single('profileImage');
export const uploadCarImages = upload.array('images', 5);
export const uploadTourPackageImage = upload.single('image');