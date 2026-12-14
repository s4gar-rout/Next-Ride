
import imagekit from '../config/imagekit.js';

export const uploadImage = async (file, userId) => {
    const extension = file.mimetype.split('/')[1];

    const result = await imagekit.upload({
        file: file.buffer,
        fileName: `profile-${userId}-${Date.now()}.${extension}`,
        folder: '/nextride/profiles'
    });

    return {
        url: result.url,
        fileId: result.fileId
    };
};


// Delete image from ImageKit
export const deleteImage = async (fileId) => {
    if (!fileId) return;

    return await imagekit.deleteFile(fileId);
};
