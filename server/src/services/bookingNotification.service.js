
import { sendEmail } from './email.service.js';
import { getBookingNotificationData } from './notification.service.js';

import {
    bookingRequestTemplate,
    bookingConfirmedTemplate,
    bookingRejectedTemplate,
    bookingCancelledTemplate,
    bookingCompletedTemplate,
} from '../utils/emailTemplates.js';

const MAX_ATTEMPTS = 3;

const delay = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

const isRetryableError = (error) => {
    // Retry rate limits and temporary Brevo server errors.
    if (
        error.statusCode === 429 ||
        error.statusCode >= 500
    ) {
        return true;
    }

    // Network-level failures can be temporary.
    return error instanceof TypeError;
};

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

        if (!to) {
            throw new Error(
                `Recipient email not found for booking ${bookingId}`
            );
        }

        const htmlContent = template(bookingData);

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                await sendEmail({
                    to,
                    subject,
                    htmlContent,
                    textContent: subject,
                });

                console.log(
                    `Booking notification sent successfully: ${subject}`
                );

                return true;

            } catch (error) {
                const shouldRetry =
                    isRetryableError(error) &&
                    attempt < MAX_ATTEMPTS;

                console.error(
                    `Booking notification attempt ${attempt}/${MAX_ATTEMPTS} failed:`,
                    error.message
                );

                if (!shouldRetry) {
                    throw error;
                }

                // Wait 1 second, then 2 seconds before retrying.
                await delay(attempt * 1000);
            }
        }

    } catch (error) {
        // Notification failure must never interrupt booking operations.
        console.error(
            `Booking notification permanently failed for booking ${bookingId}:`,
            error.message
        );

        return false;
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
