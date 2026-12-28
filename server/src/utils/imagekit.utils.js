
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




export const uploadMultipleImages = async (files, carId) => {
    const uploadedImages = await Promise.all(
        files.map(async (file, index) => {
            const extension = file.mimetype.split('/')[1];

            const result = await imagekit.upload({
                file: file.buffer,
                fileName: `car-${carId}-${Date.now()}-${index}.${extension}`,
                folder: '/nextride/cars'
            });

            return {
                url: result.url,
                fileId: result.fileId
            };
        })
    );

    return uploadedImages;
};




export const uploadMultipleTourPackageImages = async (
    files,
    tourPackageId
) => {
    const uploadedImages = await Promise.all(
        files.map(async (file, index) => {
            const extension = file.mimetype.split('/')[1];

            const result = await imagekit.upload({
                file: file.buffer,
                fileName: `tour-package-${tourPackageId}-${Date.now()}-${index}.${extension}`,
                folder: '/nextride/tour-packages'
            });

            return {
                url: result.url,
                fileId: result.fileId
            };
        })
    );

    return uploadedImages;
};

export const uploadIssueAttachmentImage = async (file, issueRef) => {
    const extension = file.mimetype.split('/')[1];

    const result = await imagekit.upload({
        file: file.buffer,
        fileName: `issue-${issueRef}-${Date.now()}.${extension}`,
        folder: '/nextride/issues',
    });

    return {
        url: result.url,
        fileId: result.fileId,
    };
};
