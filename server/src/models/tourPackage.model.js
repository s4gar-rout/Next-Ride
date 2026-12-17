
import mongoose from 'mongoose';

const tourPackageSchema = new mongoose.Schema(
    {
        packageName: {
            type: String,
            required: [true, 'Package name is required'],
            trim: true
        },

        destination: {
            type: String,
            required: [true, 'Destination is required'],
            trim: true
        },

        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true
        },

        duration: {
            type: String,
            required: [true, 'Duration is required'],
            trim: true
        },

        price: {
            type: Number,
            required: [true, 'Package price is required'],
            min: [0, 'Price cannot be negative']
        },

        image: {
            url: {
                type: String,
                required: [true, 'Package image is required']
            },
            fileId: {
                type: String,
                required: [true, 'Image file ID is required']
            }
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const TourPackage = mongoose.model('TourPackage', tourPackageSchema);

export default TourPackage;
