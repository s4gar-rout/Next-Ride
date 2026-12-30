import User from '../models/user.model.js';
import Booking from '../models/booking.model.js';
import { configs } from '../config/env.js';

const getAdminBookingUrl = (bookingId) => {
    if (!configs.CLIENT_URLS) return '';
    const firstOrigin = configs.CLIENT_URLS.split(',')[0]?.trim();
    if (!firstOrigin) return '';
    return `${firstOrigin.replace(/\/+$/, '')}/admin/bookings/${bookingId}`;
};

export const getBookingNotificationData = async (bookingId) => {
    const booking = await Booking.findById(bookingId)
        .populate('user', 'name email phone')
        .populate('car', 'brand model');

    if (!booking) {
        throw new Error('Booking not found for notification');
    }

    const owner = await User.findOne({ role: 'admin' })
        .select('name email phone');

    const adminEmail = configs.ADMIN_NOTIFICATION_EMAIL || owner?.email || '';

    const bookingData = {
        bookingId: booking._id.toString(),
        customerName: booking.user?.name || 'Customer',
        customerEmail: booking.user?.email || '',
        customerPhone: booking.phone || booking.user?.phone || '',
        carName: booking.car
            ? `${booking.car.brand} ${booking.car.model}`.trim()
            : 'Selected Car',
        pickupLocation: booking.pickupLocation,
        dropLocation: booking.dropLocation,
        startDate: booking.startDate,
        endDate: booking.endDate,
        tripType: booking.tripType,
        totalPrice: booking.totalPrice,
        driverCharge: booking.driverCharge ?? 0,
        finalAgreedFare: booking.finalAgreedFare ?? null,
        cancellationDate: booking.statusUpdatedAt || booking.updatedAt || new Date(),
        adminBookingUrl: getAdminBookingUrl(booking._id.toString()),
        supportEmail: configs.SUPPORT_EMAIL || '',
        supportPhone: configs.SUPPORT_PHONE || owner?.phone || '',
    };

    return {
        booking,
        owner,
        adminEmail,
        bookingData,
    };
};
