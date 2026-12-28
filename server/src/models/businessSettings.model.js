import mongoose from 'mongoose';

const businessSettingsSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            default: 'primary',
            unique: true,
        },
        bookingPhone: {
            type: String,
            trim: true,
            default: '',
        },
    },
    { timestamps: true }
);

const BusinessSettings = mongoose.model('BusinessSettings', businessSettingsSchema);

export default BusinessSettings;
