
import User from '../models/user.model.js';
import Booking from '../models/booking.model.js';

export const getBookingNotificationData = async (bookingId) => {
    const booking = await Booking.findById(bookingId)
        .populate('user', 'name email phone')
        .populate('car', 'brand model');

    if (!booking) {
        throw new Error('Booking not found for notification');
    }

    const owner = await User.findOne({ role: 'admin' })
        .select('name email phone');

    if (!owner) {
        throw new Error('NEXTRIDE owner account not found');
    }

    const bookingData = {
        customerName: booking.user.name,
        carName: `${booking.car.brand} ${booking.car.model}`,
        pickupLocation: booking.pickupLocation,
        dropLocation: booking.dropLocation,
        totalPrice: booking.totalPrice,
        bookingId: booking._id.toString(),
        ownerPhone: owner.phone,
    };

    return {
        booking,
        owner,
        bookingData,
    };
};
