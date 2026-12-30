import test from 'node:test';
import assert from 'node:assert/strict';
import { validationResult } from 'express-validator';

const { default: Review, REVIEW_TAGS, REVIEW_STATUSES } = await import(
    '../src/models/review.model.js'
);
const { createReviewValidator, moderateReviewValidator } = await import(
    '../src/validators/review.validators.js'
);

const runValidators = async (validators, body, params = {}) => {
    const req = { body, params };
    for (const validator of validators) {
        await validator.run(req);
    }
    return validationResult(req);
};

test('Review model enforces unique booking constraint, rating bounds, tags, and pending default status', () => {
    const paths = Review.schema.paths;
    assert.equal(paths.booking.options.unique, true);
    assert.equal(paths.booking.options.required, true);
    assert.equal(paths.user.options.required, true);
    assert.equal(paths.rating.options.min[0], 1);
    assert.equal(paths.rating.options.max[0], 5);
    assert.deepEqual(
        paths.tags.$embeddedSchemaType?.enumValues || paths.tags.options.type[0].enum,
        REVIEW_TAGS
    );
    assert.deepEqual(paths.status.enumValues, REVIEW_STATUSES);
    assert.equal(paths.status.defaultValue, 'pending');
});

test('createReviewValidator validates rating (1-5), bookingId, tags, and comment length', async () => {
    const valid = await runValidators(createReviewValidator, {
        bookingId: '507f1f77bcf86cd799439011',
        rating: 5,
        tags: ['Professional driver', 'Clean vehicle'],
        comment: 'Smooth and punctual trip.',
    });
    assert.equal(valid.isEmpty(), true, JSON.stringify(valid.array()));

    const ratingTooLow = await runValidators(createReviewValidator, {
        bookingId: '507f1f77bcf86cd799439011',
        rating: 0,
    });
    assert.equal(ratingTooLow.isEmpty(), false);

    const ratingTooHigh = await runValidators(createReviewValidator, {
        bookingId: '507f1f77bcf86cd799439011',
        rating: 6,
    });
    assert.equal(ratingTooHigh.isEmpty(), false);

    const ratingFloat = await runValidators(createReviewValidator, {
        bookingId: '507f1f77bcf86cd799439011',
        rating: 4.5,
    });
    assert.equal(ratingFloat.isEmpty(), false);

    const invalidTag = await runValidators(createReviewValidator, {
        bookingId: '507f1f77bcf86cd799439011',
        rating: 4,
        tags: ['Unknown tag'],
    });
    assert.equal(invalidTag.isEmpty(), false);

    const invalidBookingId = await runValidators(createReviewValidator, {
        bookingId: 'not-an-object-id',
        rating: 4,
    });
    assert.equal(invalidBookingId.isEmpty(), false);
});

test('moderateReviewValidator validates review ID and moderation statuses', async () => {
    const valid = await runValidators(
        moderateReviewValidator,
        { status: 'approved' },
        { id: '507f1f77bcf86cd799439011' }
    );
    assert.equal(valid.isEmpty(), true, JSON.stringify(valid.array()));

    const invalidStatus = await runValidators(
        moderateReviewValidator,
        { status: 'deleted' },
        { id: '507f1f77bcf86cd799439011' }
    );
    assert.equal(invalidStatus.isEmpty(), false);
});
