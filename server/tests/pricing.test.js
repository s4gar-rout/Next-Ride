import test from 'node:test';
import assert from 'node:assert/strict';
import {
    isTimeInNightWindow,
    calculateNightCharge,
    calculateAuthoritativePricing,
} from '../src/services/pricing.service.js';

test('isTimeInNightWindow handles windows crossing midnight', () => {
    assert.equal(isTimeInNightWindow('23:30', '22:00', '06:00'), true);
    assert.equal(isTimeInNightWindow('04:15', '22:00', '06:00'), true);
    assert.equal(isTimeInNightWindow('14:00', '22:00', '06:00'), false);
});

test('calculateNightCharge respects enabled flag and scheduled time', () => {
    assert.equal(
        calculateNightCharge({ enabled: false, amount: 500, scheduledTime: '23:00' }),
        0
    );
    assert.equal(
        calculateNightCharge({ enabled: true, amount: 500, scheduledTime: '14:00' }),
        0
    );
    assert.equal(
        calculateNightCharge({ enabled: true, amount: 500, scheduledTime: '23:00', chargeType: 'per-night', nights: 2 }),
        1000
    );
});

test('calculateAuthoritativePricing computes extra KM, extra hours, and estimated total', () => {
    const result = calculateAuthoritativePricing({
        baseFare: 3000,
        includedKm: 80,
        actualKm: 110,
        extraKmRate: 20,
        includedHours: 8,
        actualHours: 10,
        extraHourRate: 150,
        nightChargeConfig: { enabled: true, amount: 400, scheduledTime: '23:00' },
        driverAllowance: 300,
        otherCharges: 100,
    });

    assert.equal(result.extraKm, 30);
    assert.equal(result.extraKmCharge, 600);
    assert.equal(result.extraHours, 2);
    assert.equal(result.extraHourCharge, 300);
    assert.equal(result.nightCharge, 400);
    assert.equal(result.estimatedTotal, 4700);
});
