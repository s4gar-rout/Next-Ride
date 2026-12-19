
import { sendEmail } from './email.service.js';
import { getBookingNotificationData } from './notification.service.js';

import {
    bookingRequestTemplate,
    bookingConfirmedTemplate,
    bookingRejectedTemplate,
    bookingCancelledTemplate,
    bookingCompletedTemplate,
} from '../utils/emailTemplates.js';

const sendBookingNotification = async ({
    bookingId,
    recipient,
    subject,
    template,
}) => {
    try {
        const { booking, owner, bookingData } =
            await getBookingNotificationData(bookingId);

        const to =
            recipient === 'owner'
                ? owner.email
                : booking.user.email;

        const htmlContent = template(bookingData);

        await sendEmail({
            to,
            subject,
            htmlContent,
            textContent: subject,
        });

        console.log(`Notification sent: ${subject}`);
    } catch (error) {
        // Notification failure must not interrupt booking operations.
        console.error('Booking Notification Error:', error.message);
    }
};

// 1. New booking request → Owner
export const notifyNewBooking = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'owner',
        subject: 'New Booking Request - NEXTRIDE',
        template: bookingRequestTemplate,
    });

// 2. Booking confirmed → Customer
export const notifyBookingConfirmed = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Your Booking is Confirmed - NEXTRIDE',
        template: bookingConfirmedTemplate,
    });

// 3. Booking rejected → Customer
export const notifyBookingRejected = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Booking Rejected - NEXTRIDE',
        template: bookingRejectedTemplate,
    });

// 4. Booking cancelled → Owner
export const notifyBookingCancelled = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'owner',
        subject: 'Booking Cancelled - NEXTRIDE',
        template: bookingCancelledTemplate,
    });

// 5. Booking completed → Customer
export const notifyBookingCompleted = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Trip Completed - NEXTRIDE',
        template: bookingCompletedTemplate,
    });
