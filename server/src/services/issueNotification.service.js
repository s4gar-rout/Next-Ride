import { sendEmail } from './email.service.js';
import { configs } from '../config/env.js';
import { logger } from '../utils/logger.js';
import User from '../models/user.model.js';

const escapeHtml = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const resolveAdminEmail = async () => {
    if (configs.ADMIN_NOTIFICATION_EMAIL) return configs.ADMIN_NOTIFICATION_EMAIL;
    if (configs.SUPPORT_EMAIL) return configs.SUPPORT_EMAIL;
    const owner = await User.findOne({ role: 'admin' }).select('email').lean();
    return owner?.email || '';
};

export const notifyNewIssueSubmitted = async (issue) => {
    const safeRef = escapeHtml(issue.issueRef);
    const safeCategory = escapeHtml(issue.category);
    const safeSubject = escapeHtml(issue.subject);
    const safeName = escapeHtml(issue.customerName);
    const safeDescription = escapeHtml(issue.description).replace(/\n/g, '<br />');

    // 1. Customer acknowledgement (never includes internal notes)
    if (issue.customerEmail) {
        try {
            await sendEmail({
                to: issue.customerEmail,
                subject: `Issue Report Received (${issue.issueRef}) – NEXTRIDES`,
                htmlContent: `
                    <h2>We've Received Your Report – NEXTRIDES</h2>
                    <p>Hi ${safeName},</p>
                    <p>Thank you for letting us know. Our team has received your issue report and will review it shortly.</p>
                    <p><strong>Reference ID:</strong> ${safeRef}</p>
                    <p><strong>Category:</strong> ${safeCategory}</p>
                    <p><strong>Subject:</strong> ${safeSubject}</p>
                    <p><strong>Status:</strong> Open</p>
                `,
                textContent: [
                    `We've Received Your Report – NEXTRIDES`,
                    `Reference ID: ${issue.issueRef}`,
                    `Category: ${issue.category}`,
                    `Subject: ${issue.subject}`,
                    `Status: Open`,
                ].join('\n'),
            });
        } catch (error) {
            logger.error('Failed to send issue acknowledgement email to customer', {
                issueRef: issue.issueRef,
                message: error.message,
            });
        }
    }

    // 2. Admin notification
    try {
        const adminEmail = await resolveAdminEmail();
        if (!adminEmail) return;

        await sendEmail({
            to: adminEmail,
            subject: `New Issue Reported (${issue.issueRef}) – NEXTRIDES`,
            htmlContent: `
                <h2>New Customer Issue Reported – NEXTRIDES</h2>
                <p><strong>Reference ID:</strong> ${safeRef}</p>
                <p><strong>Customer:</strong> ${safeName} (${escapeHtml(issue.customerEmail)})</p>
                ${issue.customerPhone ? `<p><strong>Phone:</strong> ${escapeHtml(issue.customerPhone)}</p>` : ''}
                <p><strong>Category:</strong> ${safeCategory}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>
                <hr />
                <p>${safeDescription}</p>
            `,
            textContent: [
                `New Customer Issue Reported – NEXTRIDES`,
                `Reference ID: ${issue.issueRef}`,
                `Customer: ${issue.customerName} (${issue.customerEmail})`,
                `Category: ${issue.category}`,
                `Subject: ${issue.subject}`,
                '',
                issue.description,
            ].join('\n'),
        });
    } catch (error) {
        logger.error('Failed to send new issue notification email to admin', {
            issueRef: issue.issueRef,
            message: error.message,
        });
    }
};

export const notifyIssueStatusUpdated = async (issue, customerUpdateMessage = '') => {
    if (!issue?.customerEmail) return;

    const safeRef = escapeHtml(issue.issueRef);
    const safeName = escapeHtml(issue.customerName);
    const safeSubject = escapeHtml(issue.subject);
    const safeStatus = escapeHtml(issue.status);
    const safeUpdate = customerUpdateMessage
        ? escapeHtml(customerUpdateMessage).replace(/\n/g, '<br />')
        : '';

    try {
        await sendEmail({
            to: issue.customerEmail,
            subject: `Issue Update (${issue.issueRef}): ${issue.status} – NEXTRIDES`,
            htmlContent: `
                <h2>Issue Status Updated – NEXTRIDES</h2>
                <p>Hi ${safeName},</p>
                <p>Your reported issue has been updated.</p>
                <p><strong>Reference ID:</strong> ${safeRef}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>
                <p><strong>Current Status:</strong> ${safeStatus}</p>
                ${safeUpdate ? `<p><strong>Update from NEXTRIDES:</strong><br />${safeUpdate}</p>` : ''}
            `,
            textContent: [
                `Issue Status Updated – NEXTRIDES`,
                `Reference ID: ${issue.issueRef}`,
                `Subject: ${issue.subject}`,
                `Current Status: ${issue.status}`,
                customerUpdateMessage ? `Update: ${customerUpdateMessage}` : '',
            ]
                .filter(Boolean)
                .join('\n'),
        });
    } catch (error) {
        logger.error('Failed to send issue status update email to customer', {
            issueRef: issue.issueRef,
            message: error.message,
        });
    }
};
