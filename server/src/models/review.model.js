import mongoose from 'mongoose';

export const REVIEW_TAGS = [
    'Professional driver',
    'Clean vehicle',
    'Comfortable ride',
    'On-time pickup',
];

export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

const reviewSchema = new mongoose.Schema(
    {
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Booking',
            required: true,
            unique: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        car: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Car',
            default: null,
        },
        rating: {
            type: Number,
            required: true,
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
            validate: {
                validator: Number.isInteger,
                message: 'Rating must be a whole number between 1 and 5',
            },
        },
        tags: {
            type: [
                {
                    type: String,
                    enum: REVIEW_TAGS,
                },
            ],
            default: [],
        },
        comment: {
            type: String,
            trim: true,
            maxlength: [1000, 'Review cannot exceed 1000 characters'],
            default: '',
        },
        status: {
            type: String,
            enum: REVIEW_STATUSES,
            default: 'pending',
        },
        moderatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        moderatedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });

const Review = mongoose.model('Review', reviewSchema);

export default Review;
