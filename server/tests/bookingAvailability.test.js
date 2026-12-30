import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

const { default: Car } = await import('../src/models/car.model.js');
const { default: Booking } = await import('../src/models/booking.model.js');
const { default: User } = await import('../src/models/user.model.js');
const { createBooking, updateBookingStatus } = await import(
    '../src/controllers/booking.controller.js'
);

const createMockRes = () => {
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
    return res;
};

test('booking.controller removes overlapping booking conflict checks', () => {
    const source = fs.readFileSync(
        path.join(serverRoot, 'src', 'controllers', 'booking.controller.js'),
        'utf8'
    );
    assert.doesNotMatch(source, /Car is already booked for the selected dates/);
    assert.doesNotMatch(source, /Car is already confirmed for another booking/);
    assert.doesNotMatch(source, /overlappingBooking/);
});

test('Multiple customers can book and confirm the same available vehicle for the same date, while admin unavailability blocks bookings', async () => {
    const originalCarFindOne = Car.findOne;
    const originalUserFindOne = User.findOne;
    const originalBookingCreate = Booking.create;
    const originalBookingFindById = Booking.findById;
    const originalBookingFindOneAndUpdate = Booking.findOneAndUpdate;

    User.findOne = () => ({
        select: () => ({
            lean: async () => null,
        }),
    });

    const carId = '507f1f77bcf86cd799439011';
    const createdRecords = [];

    const mockCar = {
        _id: carId,
        isDeleted: false,
        isAvailable: true,
        driverCharge: 300,
        pricing: { oneWayPerKm: 14, roundTripPerKm: 12 },
    };

    Car.findOne = async (query) => {
        if (query._id === carId && query.isDeleted === false) {
            return mockCar;
        }
        return null;
    };

    Booking.create = async (payload) => {
        const record = {
            _id: `507f1f77bcf86cd79943902${createdRecords.length + 1}`,
            ...payload,
        };
        createdRecords.push(record);
        return record;
    };

    Booking.findById = (id) => {
        const found = createdRecords.find((r) => r._id === id) || null;
        if (!found) {
            return {
                populate() {
                    return this;
                },
                lean: async () => null,
                then: (resolve) => Promise.resolve(null).then(resolve),
            };
        }
        return {
            ...found,
            populate() {
                return this;
            },
            lean: async () => found,
            then: (resolve) => Promise.resolve(found).then(resolve),
        };
    };

    Booking.findOneAndUpdate = (query, update) => {
        const idx = createdRecords.findIndex(
            (r) => r._id === query._id && r.status === query.status
        );
        const result =
            idx === -1
                ? null
                : (createdRecords[idx] = { ...createdRecords[idx], ...update.$set });
        return {
            populate() {
                return this;
            },
            then: (resolve) => Promise.resolve(result).then(resolve),
        };
    };

    try {
        const makeReq = (userId, phone) => ({
            user: { id: userId },
            body: {
                bookingType: 'direct',
                car: carId,
                tripType: 'one-way',
                pickupLocation: 'Jharsuguda',
                dropLocation: 'Sambalpur',
                startDate: '2026-12-31T09:00:00.000Z',
                endDate: '2026-12-31T23:59:59.000Z',
                totalKm: 55,
                phone,
            },
        });

        // Scenarios 1, 2, 3: Customers A, B, C book the same car for 31 December
        for (const [idx, cust] of [
            ['507f1f77bcf86cd799439101', '9876543210'],
            ['507f1f77bcf86cd799439102', '9876543211'],
            ['507f1f77bcf86cd799439103', '9876543212'],
        ].entries()) {
            const res = createMockRes();
            await createBooking(makeReq(cust[0], cust[1]), res, (err) => {
                throw err;
            });
            assert.equal(res.statusCode, 201);
            assert.equal(res.body?.success, true);
            assert.equal(createdRecords.length, idx + 1);
        }

        // Scenario 4: Confirm Customer A's booking, then confirm Customer B's booking & create Customer D's booking
        const confirmResA = createMockRes();
        await updateBookingStatus(
            {
                user: { id: '507f1f77bcf86cd799439999' },
                params: { id: createdRecords[0]._id },
                body: { status: 'confirmed', finalAgreedFare: 1000 },
            },
            confirmResA,
            (err) => {
                throw err;
            }
        );
        assert.equal(confirmResA.statusCode, 200);
        assert.equal(createdRecords[0].status, 'confirmed');

        const confirmResB = createMockRes();
        await updateBookingStatus(
            {
                user: { id: '507f1f77bcf86cd799439999' },
                params: { id: createdRecords[1]._id },
                body: { status: 'confirmed', finalAgreedFare: 1050 },
            },
            confirmResB,
            (err) => {
                throw err;
            }
        );
        assert.equal(confirmResB.statusCode, 200);
        assert.equal(createdRecords[1].status, 'confirmed');

        const resD = createMockRes();
        await createBooking(
            makeReq('507f1f77bcf86cd799439104', '9876543213'),
            resD,
            (err) => {
                throw err;
            }
        );
        assert.equal(resD.statusCode, 201);
        assert.equal(createdRecords.length, 4);

        // Scenario 5: Admin marks vehicle Unavailable -> new booking blocked
        mockCar.isAvailable = false;
        const blockedRes = createMockRes();
        await createBooking(
            makeReq('507f1f77bcf86cd799439105', '9876543214'),
            blockedRes,
            (err) => {
                throw err;
            }
        );
        assert.equal(blockedRes.statusCode, 409);
        assert.equal(blockedRes.body?.message, 'Car is currently unavailable');
        assert.equal(createdRecords.length, 4);

        // Scenario 6: Admin marks vehicle Available again -> new booking allowed
        mockCar.isAvailable = true;
        const reopenedRes = createMockRes();
        await createBooking(
            makeReq('507f1f77bcf86cd799439105', '9876543214'),
            reopenedRes,
            (err) => {
                throw err;
            }
        );
        assert.equal(reopenedRes.statusCode, 201);
        assert.equal(createdRecords.length, 5);
    } finally {
        Car.findOne = originalCarFindOne;
        User.findOne = originalUserFindOne;
        Booking.create = originalBookingCreate;
        Booking.findById = originalBookingFindById;
        Booking.findOneAndUpdate = originalBookingFindOneAndUpdate;
    }
});
