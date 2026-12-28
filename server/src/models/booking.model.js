
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
    {
        // Customer reference
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        // Booking category
        bookingType: {
            type: String,
            enum: ['direct', 'local-package', 'tour-package'],
            default: 'direct'
        },

        // Optional package references
        localPackage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'LocalPackage',
            default: null
        },

        tourPackage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TourPackage',
            default: null
        },

        // Historical package snapshot at booking time
        packageSnapshot: {
            packageName: { type: String, trim: true, default: null },
            destination: { type: String, trim: true, default: null },
            duration: { type: String, trim: true, default: null },
            durationHours: { type: Number, min: 0, default: null },
            includedKm: { type: Number, min: 0, default: null },
            extraKmRate: { type: Number, min: 0, default: null },
            extraHourRate: { type: Number, min: 0, default: null },
            packagePrice: { type: Number, min: 0, default: null }
        },

        // Selected car
        car: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Car',
            required: true
        },

        // Trip details
        tripType: {
            type: String,
            enum: ['one-way', 'round-trip', 'local-package', 'tour-package'],
            required: true
        },

        pickupLocation: {
            type: String,
            required: true,
            trim: true
        },

        dropLocation: {
            type: String,
            trim: true,
            default: ''
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        // Approximate distance entered by customer (or includedKm for local packages)
        totalKm: {
            type: Number,
            min: [0, 'Distance cannot be negative'],
            default: 0
        },

        // Price snapshot at booking time
        pricePerKm: {
            type: Number,
            min: [0, 'Price cannot be negative'],
            default: 0
        },

        // Car-wise driver charge snapshot at booking time
        driverCharge: {
            type: Number,
            min: [0, 'Driver charge cannot be negative'],
            default: 0
        },

        totalPrice: {
            type: Number,
            required: true,
            min: [0, 'Total price cannot be negative']
        },

        // Final agreed fare entered by admin upon confirmation
        finalAgreedFare: {
            type: Number,
            min: [0, 'Final agreed fare cannot be negative'],
            default: null
        },

        statusUpdatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        statusUpdatedAt: {
            type: Date,
            default: null
        },

        // Customer contact
        phone: {
            type: String,
            required: true,
            trim: true
        },

        // Optional notes from customer
        specialInstructions: {
            type: String,
            trim: true,
            maxlength: [500, 'Special instructions cannot exceed 500 characters'],
            default: ''
        },

        // Booking status
        status: {
            type: String,
            enum: [
                'pending',
                'confirmed',
                'rejected',
                'cancelled',
                'completed'
            ],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
