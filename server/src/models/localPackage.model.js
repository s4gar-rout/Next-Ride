
import mongoose from 'mongoose';

const localPackageSchema = new mongoose.Schema(
    {
        packageName: {
            type: String,
            required: [true, 'Package name is required'],
            trim: true,
            maxlength: [100, 'Package name cannot exceed 100 characters']
        },

        durationHours: {
            type: Number,
            required: [true, 'Duration is required'],
            min: [1, 'Duration must be at least 1 hour']
        },

        includedKm: {
            type: Number,
            required: [true, 'Included KM is required'],
            min: [1, 'Included KM must be at least 1']
        },

        // Multiple cars with individual package pricing
        availableCars: [
            {
                car: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Car',
                    required: [true, 'Car is required']
                },

                packagePrice: {
                    type: Number,
                    required: [true, 'Package price is required'],
                    min: [0, 'Package price cannot be negative']
                }
            }
        ],

        extraKmRate: {
            type: Number,
            required: [true, 'Extra KM rate is required'],
            min: [0, 'Extra KM rate cannot be negative']
        },

        extraHourRate: {
            type: Number,
            required: [true, 'Extra hour rate is required'],
            min: [0, 'Extra hour rate cannot be negative']
        },

        // Local package's own mandatory image
        image: {
            url: {
                type: String,
                required: [true, 'Local package image URL is required'],
                trim: true
            },

            fileId: {
                type: String,
                required: [true, 'Local package image file ID is required'],
                trim: true
            }
        },

        isActive: {
            type: Boolean,
            default: true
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

// At least one car must be assigned to a package
localPackageSchema.path('availableCars').validate(
    function (cars) {
        return Array.isArray(cars) && cars.length > 0;
    },
    'At least one car must be assigned to the local package'
);

// Prevent duplicate car assignments
localPackageSchema.path('availableCars').validate(
    function (cars) {
        if (!Array.isArray(cars)) return false;

        const carIds = cars.map((item) => item.car?.toString());

        return new Set(carIds).size === carIds.length;
    },
    'Duplicate cars are not allowed in a local package'
);

// Indexes
localPackageSchema.index({
    isDeleted: 1,
    isActive: 1,
    createdAt: -1
});

localPackageSchema.index({
    'availableCars.car': 1
});

const LocalPackage = mongoose.model(
    'LocalPackage',
    localPackageSchema
);

export default LocalPackage;
