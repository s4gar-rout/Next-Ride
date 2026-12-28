import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validationResult } from 'express-validator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');
const clientRoot = path.resolve(serverRoot, '..', 'Client');

const { default: Issue, ISSUE_CATEGORIES, ISSUE_STATUSES } = await import(
    '../src/models/issue.model.js'
);
const { createIssueValidator, updateIssueAdminValidator } = await import(
    '../src/validators/issue.validators.js'
);

const runValidators = async (validators, body, user = null) => {
    const req = { body, user };
    for (const validator of validators) {
        await validator.run(req);
    }
    return validationResult(req);
};

test('Issue model enforces categories, statuses, default Open, and hides adminNotes by default', () => {
    const paths = Issue.schema.paths;
    assert.deepEqual(paths.category.enumValues, ISSUE_CATEGORIES);
    assert.deepEqual(paths.status.enumValues, ISSUE_STATUSES);
    assert.equal(paths.status.defaultValue, 'Open');
    assert.equal(paths.adminNotes.options.select, false);
});

test('createIssueValidator enforces guest fields and allows authenticated submissions without re-entering them', async () => {
    const guestMissing = await runValidators(createIssueValidator, {
        category: 'Booking Issue',
        subject: 'Cannot view booking',
        description: 'Detailed description of the booking issue.',
    });
    assert.equal(guestMissing.isEmpty(), false);

    const guestValid = await runValidators(createIssueValidator, {
        category: 'Booking Issue',
        subject: 'Cannot view booking',
        description: 'Detailed description of the booking issue.',
        customerName: 'Aarav Sharma',
        customerEmail: 'aarav@example.com',
        customerPhone: '9876543210',
    });
    assert.equal(guestValid.isEmpty(), true, JSON.stringify(guestValid.array()));

    const authValid = await runValidators(
        createIssueValidator,
        {
            category: 'Vehicle Issue',
            subject: 'AC cooling low',
            description: 'AC was not cooling properly during the trip.',
            bookingId: '507f1f77bcf86cd799439011',
        },
        { id: '507f1f77bcf86cd799439012', role: 'user' }
    );
    assert.equal(authValid.isEmpty(), true, JSON.stringify(authValid.array()));

    const invalidCategory = await runValidators(
        createIssueValidator,
        {
            category: 'Invalid Category',
            subject: 'Test subject',
            description: 'Detailed description here.',
        },
        { id: '507f1f77bcf86cd799439012', role: 'user' }
    );
    assert.equal(invalidCategory.isEmpty(), false);
});

test('updateIssueAdminValidator validates status and update messages', async () => {
    const valid = await runValidators(updateIssueAdminValidator, {
        status: 'In Progress',
        adminNotes: 'Checking with assigned driver.',
        customerUpdateMessage: 'We are reviewing your trip log.',
    });
    assert.equal(valid.isEmpty(), true);

    const badStatus = await runValidators(updateIssueAdminValidator, {
        status: 'Unknown',
    });
    assert.equal(badStatus.isEmpty(), false);
});

test('Issue routes, controller, and notifications enforce ownership, rate limit, and adminNotes privacy', () => {
    const routeSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'routes', 'issue.routes.js'),
        'utf8'
    );
    assert.match(routeSource, /issueSubmissionRateLimit/);
    assert.match(routeSource, /optionalVerifyToken/);
    assert.match(routeSource, /uploadIssueAttachment/);
    assert.match(routeSource, /authorizeRoles\('admin'\)/);

    const controllerSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'controllers', 'issue.controller.js'),
        'utf8'
    );
    assert.match(controllerSource, /Booking\.findOne\(\{\s*_id:\s*bookingId,\s*user:\s*req\.user\.id/);
    assert.match(controllerSource, /delete\s+safeIssue\.adminNotes/);
    assert.match(controllerSource, /customer:\s*req\.user\.id/);

    const notifSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'services', 'issueNotification.service.js'),
        'utf8'
    );
    assert.doesNotMatch(notifSource, /adminNotes/);
});

test('Frontend exposes /report-issue, /my-reports, /admin/issues, and Footer Report an Issue link', () => {
    const appSource = fs.readFileSync(path.join(clientRoot, 'src', 'App.jsx'), 'utf8');
    assert.match(appSource, /path="\/report-issue"/);
    assert.match(appSource, /path="\/my-reports"/);
    assert.match(appSource, /path="issues"/);

    const footerSource = fs.readFileSync(
        path.join(clientRoot, 'src', 'features', 'home', 'components', 'Footer.jsx'),
        'utf8'
    );
    assert.match(footerSource, /Report an Issue/);
    assert.match(footerSource, /\/report-issue/);
});
