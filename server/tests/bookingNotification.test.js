import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    bookingRequestAdminTemplate,
    bookingConfirmedTemplate,
    bookingRejectedTemplate,
    bookingCancelledTemplate,
    bookingCompletedTemplate,
} from '../src/utils/emailTemplates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const controllerPath = path.resolve(__dirname, '../src/controllers/booking.controller.js');
const controllerSource = fs.readFileSync(controllerPath, 'utf8');

test('createBooking triggers owner notification only (no customer pending email)', () => {
    assert.match(controllerSource, /void\s+notifyNewBooking\(booking\._id\)/);
    assert.doesNotMatch(controllerSource, /notifyBookingRequestCustomer\s*\(/);
});

test('updateBookingStatus triggers confirmation, rejection, cancellation, and completion notifications', () => {
    assert.match(controllerSource, /status\s*===\s*'confirmed'[\s\S]*notifyBookingConfirmed\(updatedBooking\._id\)/);
    assert.match(controllerSource, /status\s*===\s*'rejected'[\s\S]*notifyBookingRejected\(updatedBooking\._id\)/);
    assert.match(controllerSource, /status\s*===\s*'cancelled'[\s\S]*notifyBookingCancelled\(updatedBooking\._id\)/);
    assert.match(controllerSource, /status\s*===\s*'completed'[\s\S]*notifyBookingCompleted\(updatedBooking\._id\)/);
});

test('cancelBooking triggers customer cancellation notification', () => {
    assert.match(controllerSource, /await\s+notifyBookingCancelled\(booking\._id\)/);
});

test('all booking email templates render minimal branded HTML and text with realistic data', () => {
    const sample = {
        bookingId: 'NR-1042',
        customerName: 'Aarav Sharma',
        customerPhone: '9876543210',
        customerEmail: 'aarav@example.com',
        carName: 'Toyota Innova Hycross',
        tripType: 'round-trip',
        pickupLocation: 'Mumbai Airport T2',
        dropLocation: 'Pune Station',
        startDate: '2027-01-15T00:00:00.000Z',
        totalPrice: 8500,
        finalAgreedFare: 8200,
        adminBookingUrl: 'https://nextrides.in/admin/bookings/NR-1042',
        supportEmail: 'support@nextrides.in',
        supportPhone: '+91 98765 43210',
    };

    const admin = bookingRequestAdminTemplate(sample);
    assert.match(admin.html, /New Booking Request/);
    assert.match(admin.text, /Status: Pending/);

    const confirmed = bookingConfirmedTemplate(sample);
    assert.match(confirmed.html, /Your Ride Is Confirmed/);
    assert.match(confirmed.text, /Final Agreed Fare: ₹8,200/);

    const rejected = bookingRejectedTemplate(sample);
    assert.match(rejected.html, /Booking Request Unavailable/);
    assert.match(rejected.text, /Status: Rejected/);

    const cancelled = bookingCancelledTemplate(sample);
    assert.match(cancelled.html, /Booking Cancelled/);
    assert.match(cancelled.text, /Status: Cancelled/);

    const completed = bookingCompletedTemplate(sample);
    assert.match(completed.html, /Thank You for Riding with Us/);
    assert.match(completed.text, /Status: Completed/);
});
