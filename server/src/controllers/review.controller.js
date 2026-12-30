import mongoose from 'mongoose';
import Booking from '../models/booking.model.js';
import Review, { REVIEW_STATUSES, REVIEW_TAGS } from '../models/review.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

function sanitizeReviewText(raw) {
    if (typeof raw !== 'string') return '';
    return raw
        .replace(/[<>]/g, '')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim()
        .slice(0, 1000);
}

export const createReview = async (req, res, next) => {
    try {
        const customerId = req.user?.id;
        if (!customerId) {
            return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Authentication required.');
        }

        const { bookingId, rating, tags = [], comment = '' } = req.body;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid booking reference.');
        }

        const booking = await Booking.findById(bookingId).select('user car status');
        if (!booking) {
            return sendError(res, HTTP_STATUS.NOT_FOUND, 'Booking not found.');
        }

        if (String(booking.user) !== String(customerId)) {
            return sendError(
                res,
                HTTP_STATUS.FORBIDDEN,
                'You can only review your own completed bookings.'
            );
        }

        if (booking.status !== 'completed') {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Reviews can only be submitted after a ride is completed.'
            );
        }

        const existingReview = await Review.findOne({ booking: booking._id }).select('_id').lean();
        if (existingReview) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'You have already submitted a review for this booking.'
            );
        }

        const cleanTags = Array.isArray(tags)
            ? [...new Set(tags.filter((tag) => REVIEW_TAGS.includes(tag)))]
            : [];

        const cleanComment = sanitizeReviewText(comment);

        const review = await Review.create({
            booking: booking._id,
            user: customerId,
            car: booking.car || null,
            rating: Number(rating),
            tags: cleanTags,
            comment: cleanComment,
            status: 'pending',
        });

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Thank you! Your review has been submitted.',
            { review }
        );
    } catch (error) {
        if (error?.code === 11000) {
            return sendError(
                res,
                HTTP_STATUS.CONFLICT,
                'You have already submitted a review for this booking.'
            );
        }
        next(error);
    }
};

export const getMyReviews = async (req, res, next) => {
    try {
        const customerId = req.user?.id;
        if (!customerId) {
            return sendError(res, HTTP_STATUS.UNAUTHORIZED, 'Authentication required.');
        }

        const reviews = await Review.find({ user: customerId })
            .select('booking rating tags comment status createdAt')
            .sort({ createdAt: -1 })
            .lean();

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Customer reviews fetched successfully',
            { reviews }
        );
    } catch (error) {
        next(error);
    }
};

export const getPublicReviews = async (req, res, next) => {
    try {
        const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));

        const [reviews, summaryAgg] = await Promise.all([
            Review.find({ status: 'approved' })
                .populate('user', 'name')
                .populate('car', 'brand model category')
                .select('user car rating tags comment createdAt')
                .sort({ createdAt: -1 })
                .limit(limit)
                .lean(),
            Review.aggregate([
                { $match: { status: 'approved' } },
                {
                    $group: {
                        _id: null,
                        totalReviews: { $sum: 1 },
                        averageRating: { $avg: '$rating' },
                    },
                },
            ]),
        ]);

        const summary = summaryAgg[0] || { totalReviews: 0, averageRating: 0 };

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Public reviews fetched successfully',
            {
                reviews,
                summary: {
                    totalReviews: summary.totalReviews,
                    averageRating: Number((summary.averageRating || 0).toFixed(1)),
                },
            }
        );
    } catch (error) {
        next(error);
    }
};

export const getAdminReviews = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
        const statusParam = String(req.query.status || 'all').toLowerCase();

        const filter = {};
        if (statusParam !== 'all' && REVIEW_STATUSES.includes(statusParam)) {
            filter.status = statusParam;
        }

        const [reviews, totalFiltered, statsAgg] = await Promise.all([
            Review.find(filter)
                .populate('user', 'name email phone')
                .populate('booking', 'pickupLocation dropLocation startDate bookingType')
                .populate('car', 'brand model category')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Review.countDocuments(filter),
            Review.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        ratingSum: { $sum: '$rating' },
                    },
                },
            ]),
        ]);

        const statusCounts = { pending: 0, approved: 0, rejected: 0 };
        let totalReviews = 0;
        let totalRatingSum = 0;

        for (const row of statsAgg) {
            if (row._id in statusCounts) {
                statusCounts[row._id] = row.count;
            }
            totalReviews += row.count;
            totalRatingSum += row.ratingSum;
        }

        const averageRating =
            totalReviews > 0 ? Number((totalRatingSum / totalReviews).toFixed(1)) : 0;

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Admin reviews fetched successfully',
            {
                reviews,
                stats: {
                    totalReviews,
                    averageRating,
                    ...statusCounts,
                },
                pagination: {
                    currentPage: page,
                    totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
                    totalItems: totalFiltered,
                },
            }
        );
    } catch (error) {
        next(error);
    }
};

export const moderateReview = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const review = await Review.findByIdAndUpdate(
            id,
            {
                status,
                moderatedBy: req.user.id,
                moderatedAt: new Date(),
            },
            { returnDocument: 'after' }
        )
            .populate('user', 'name email')
            .populate('car', 'brand model');

        if (!review) {
            return sendError(res, HTTP_STATUS.NOT_FOUND, 'Review not found.');
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            `Review marked as ${status}.`,
            { review }
        );
    } catch (error) {
        next(error);
    }
};
