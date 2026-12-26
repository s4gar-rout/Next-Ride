
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
    {
        // Customer reference
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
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
            enum: ['one-way', 'round-trip'],
            required: true
        },

        pickupLocation: {
            type: String,
            required: true,
            trim: true
        },

        dropLocation: {
            type: String,
            required: true,
            trim: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        // Approximate distance entered by customer
        totalKm: {
            type: Number,
            required: true,
            min: [1, 'Distance must be at least 1 KM']
        },

        // Price snapshot at booking time
        pricePerKm: {
            type: Number,
            required: true,
            min: [0, 'Price cannot be negative']
        },

        totalPrice: {
            type: Number,
            required: true,
            min: [0, 'Total price cannot be negative']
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
