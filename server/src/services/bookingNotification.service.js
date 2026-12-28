import { sendEmail } from './email.service.js';
import { getBookingNotificationData } from './notification.service.js';
import { logger } from '../utils/logger.js';

import {
    bookingRequestCustomerTemplate,
    bookingRequestAdminTemplate,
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
        const { booking, adminEmail, bookingData } =
            await getBookingNotificationData(bookingId);

        const to =
            recipient === 'owner'
                ? adminEmail
                : booking.user?.email;

        if (!to) {
            throw new Error(
                `Recipient email not found for booking ${bookingId}`
            );
        }

        const { html, text } = template(bookingData);

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                await sendEmail({
                    to,
                    subject,
                    htmlContent: html,
                    textContent: text,
                });

                logger.info('Booking notification sent successfully', { subject });

                return true;

            } catch (error) {
                const shouldRetry =
                    isRetryableError(error) &&
                    attempt < MAX_ATTEMPTS;

                logger.error(`Booking notification attempt ${attempt}/${MAX_ATTEMPTS} failed`, {
                    message: error.message,
                });

                if (!shouldRetry) {
                    throw error;
                }

                // Wait 1 second, then 2 seconds before retrying.
                await delay(attempt * 1000);
            }
        }

    } catch (error) {
        // Notification failure must never interrupt booking operations.
        logger.error('Booking notification permanently failed', {
            bookingId: String(bookingId),
            message: error.message,
        });

        return false;
    }
};

// 1a. New booking request → Admin/Owner
export const notifyNewBooking = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'owner',
        subject: 'New Booking Request – NEXTRIDES',
        template: bookingRequestAdminTemplate,
    });

// 1b. Booking request received → Customer
export const notifyBookingRequestCustomer = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Booking Request Received – NEXTRIDES',
        template: bookingRequestCustomerTemplate,
    });

// 2. Booking confirmed → Customer
export const notifyBookingConfirmed = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Your Booking is Confirmed – NEXTRIDES',
        template: bookingConfirmedTemplate,
    });

// 3. Booking rejected → Customer
export const notifyBookingRejected = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Booking Request Update – NEXTRIDES',
        template: bookingRejectedTemplate,
    });

// 4. Booking cancelled → Customer
export const notifyBookingCancelled = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Booking Cancelled – NEXTRIDES',
        template: bookingCancelledTemplate,
    });

// 5. Booking completed → Customer
export const notifyBookingCompleted = (bookingId) =>
    sendBookingNotification({
        bookingId,
        recipient: 'customer',
        subject: 'Trip Completed – NEXTRIDES',
        template: bookingCompletedTemplate,
    });
