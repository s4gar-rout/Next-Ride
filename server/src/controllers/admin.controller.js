import Car from '../models/car.model.js';
import Booking from '../models/booking.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';

export const getAdminDashboardStats = async (req, res, next) => {
    try {
        const [
            totalCars,
            availableCars,
            unavailableCars,
            bookingCounts,
            recentBookings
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
                .limit(8)
        ]);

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
                recentBookings
            }
        );
    } catch (error) {
        next(error);
    }
};
