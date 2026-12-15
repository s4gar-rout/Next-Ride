import mongoose from 'mongoose';

const localPackageSchema = new mongoose.Schema(
    {
        car: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Car',
            required: [true, 'Car is required']
        },

        packageName: {
            type: String,
            required: [true, 'Package name is required'],
            trim: true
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

        basePrice: {
            type: Number,
            required: [true, 'Base price is required'],
            min: [0, 'Price cannot be negative']
        },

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

        isActive: {
            type: Boolean,
            default: true
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

const LocalPackage = mongoose.model('LocalPackage', localPackageSchema);

export default LocalPackage;