import Car from '../models/car.model.js';
import Booking from '../models/booking.model.js';
import Review from '../models/review.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';

export const getAdminDashboardStats = async (req, res, next) => {
    try {
        const [
            totalCars,
            availableCars,
            unavailableCars,
            bookingCounts,
            recentBookings,
            reviewStatsAgg
        ] = await Promise.all([
            Car.countDocuments({ isDeleted: false }),
            Car.countDocuments({ isDeleted: false, isAvailable: true }),
            Car.countDocuments({ isDeleted: false, isAvailable: false }),
            Booking.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ]),
            Booking.find({})
                .populate('user', 'name email phone')
                .populate('car', 'brand model category registrationNumber images')
                .sort({ createdAt: -1 })
                .limit(8),
            Review.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        ratingSum: { $sum: '$rating' }
                    }
                }
            ])
        ]);

        let totalReviews = 0;
        let pendingReviews = 0;
        let approvedReviews = 0;
        let totalRatingSum = 0;

        for (const item of reviewStatsAgg) {
            totalReviews += item.count;
            totalRatingSum += item.ratingSum;
            if (item._id === 'pending') pendingReviews = item.count;
            if (item._id === 'approved') approvedReviews = item.count;
        }

        const averageRating =
            totalReviews > 0 ? Number((totalRatingSum / totalReviews).toFixed(1)) : 0;

        const statusMap = {
            pending: 0,
            confirmed: 0,
            cancelled: 0,
            rejected: 0,
            completed: 0
        };

        for (const item of bookingCounts) {
            if (item._id in statusMap) {
                statusMap[item._id] = item.count;
            }
        }

        const totalBookings = Object.values(statusMap).reduce(
            (sum, count) => sum + count,
            0
        );

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Admin dashboard statistics fetched successfully',
            {
                cars: {
                    total: totalCars,
                    available: availableCars,
                    unavailable: unavailableCars
                },
                bookings: {
                    total: totalBookings,
                    ...statusMap
                },
                reviews: {
                    total: totalReviews,
                    pending: pendingReviews,
                    approved: approvedReviews,
                    averageRating
                },
                recentBookings
            }
        );
    } catch (error) {
        next(error);
    }
};
