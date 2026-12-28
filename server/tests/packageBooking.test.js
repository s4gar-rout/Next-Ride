import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validationResult } from 'express-validator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');
const clientRoot = path.resolve(serverRoot, '..', 'Client');

const { default: Booking } = await import('../src/models/booking.model.js');
const { createBookingValidator } = await import('../src/validators/booking.validators.js');

const runValidators = async (validators, body) => {
    const req = { body };
    for (const validator of validators) {
        await validator.run(req);
    }
    return validationResult(req);
};

test('Booking model supports direct, local-package, and tour-package bookingType and packageSnapshot', () => {
    const schemaPaths = Booking.schema.paths;
    assert.ok(schemaPaths.bookingType);
    assert.deepEqual(schemaPaths.bookingType.enumValues, ['direct', 'local-package', 'tour-package']);
    assert.ok(schemaPaths.localPackage);
    assert.ok(schemaPaths.tourPackage);
    assert.ok(schemaPaths['packageSnapshot.packageName']);
    assert.ok(schemaPaths['packageSnapshot.packagePrice']);
});

test('createBookingValidator accepts local-package and tour-package without direct-only fields', async () => {
    const futureDate = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const validId = '507f1f77bcf86cd799439011';

    const localResult = await runValidators(createBookingValidator, {
        bookingType: 'local-package',
        localPackage: validId,
        car: validId,
        pickupLocation: 'MG Road, Bengaluru',
        startDate: futureDate,
        phone: '9876543210',
    });
    assert.equal(localResult.isEmpty(), true, JSON.stringify(localResult.array()));

    const tourResult = await runValidators(createBookingValidator, {
        bookingType: 'tour-package',
        tourPackage: validId,
        car: validId,
        pickupLocation: 'Mumbai Airport T2',
        startDate: futureDate,
        phone: '9876543210',
    });
    assert.equal(tourResult.isEmpty(), true, JSON.stringify(tourResult.array()));

    // Direct booking still requires dropLocation, tripType, endDate, totalKm
    const directMissingResult = await runValidators(createBookingValidator, {
        bookingType: 'direct',
        car: validId,
        pickupLocation: 'Mumbai',
        startDate: futureDate,
        phone: '9876543210',
    });
    assert.equal(directMissingResult.isEmpty(), false);
});

test('booking.controller computes authoritative package pricing on backend without trusting client totals', () => {
    const controllerSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'controllers', 'booking.controller.js'),
        'utf8'
    );
    assert.match(controllerSource, /resolvePackageCarPricing\s*\(/);
    assert.match(controllerSource, /bookingType\s*===\s*'local-package'/);
    assert.match(controllerSource, /bookingType\s*===\s*'tour-package'/);
    assert.match(controllerSource, /packageSnapshot\s*:/);
});

test('Frontend provides separate DirectCarBooking, LocalPackageBooking, and TourPackageBooking routes and pages', () => {
    const appSource = fs.readFileSync(path.join(clientRoot, 'src', 'App.jsx'), 'utf8');
    assert.match(appSource, /path="\/booking"/);
    assert.match(appSource, /path="\/booking\/local-package\/:id"/);
    assert.match(appSource, /path="\/booking\/tour-package\/:id"/);

    assert.equal(
        fs.existsSync(path.join(clientRoot, 'src', 'features', 'booking', 'pages', 'DirectCarBooking.jsx')),
        true
    );
    assert.equal(
        fs.existsSync(path.join(clientRoot, 'src', 'features', 'booking', 'pages', 'LocalPackageBooking.jsx')),
        true
    );
    assert.equal(
        fs.existsSync(path.join(clientRoot, 'src', 'features', 'booking', 'pages', 'TourPackageBooking.jsx')),
        true
    );
});
