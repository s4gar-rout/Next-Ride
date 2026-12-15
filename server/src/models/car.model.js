
import mongoose from 'mongoose';

const carSchema = new mongoose.Schema(
    {
        // Basic car information
        brand: {
            type: String,
            required: [true, 'Car brand is required'],
            trim: true
        },

        model: {
            type: String,
            required: [true, 'Car model is required'],
            trim: true
        },

        category: {
            type: String,
            required: [true, 'Car category is required'],
            enum: ['SUV', 'Sedan', 'Hatchback', 'MUV', 'Luxury']
        },

        registrationNumber: {
            type: String,
            required: [true, 'Registration number is required'],
            unique: true,
            uppercase: true,
            trim: true
        },

        // Vehicle specifications
        fuelType: {
            type: String,
            required: [true, 'Fuel type is required'],
            enum: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
        },

        transmission: {
            type: String,
            enum: ['Manual', 'Automatic'],
            default: null
        },

        seatingCapacity: {
            type: Number,
            required: [true, 'Seating capacity is required'],
            min: 1
        },

        // ImageKit images
        images: {
            type: [
                {
                    url: {
                        type: String,
                        required: true
                    },
                    fileId: {
                        type: String,
                        required: true
                    }
                }
            ],
            default: []
        },

        // Admin-defined car pricing
        pricing: {
            oneWayPerKm: {
                type: Number,
                min: 0
            },

            roundTripPerKm: {
                type: Number,
                min: 0
            }
        },

        // Car availability
        isAvailable: {
            type: Boolean,
            default: true
        },

        // Soft delete
        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Car = mongoose.model('Car', carSchema);

export default Car;
