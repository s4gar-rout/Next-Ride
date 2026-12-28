import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Issue from '../models/issue.model.js';
import Booking from '../models/booking.model.js';
import User from '../models/user.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';
import {
    deleteImage,
    uploadIssueAttachmentImage,
} from '../utils/imagekit.utils.js';
import {
    notifyIssueStatusUpdated,
    notifyNewIssueSubmitted,
} from '../services/issueNotification.service.js';

const generateIssueRef = () =>
    `NR-ISS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

export const createIssue = async (req, res, next) => {
    let uploadedFileId = null;

    try {
        const {
            category,
            subject,
            description,
            bookingId,
            customerName: guestName,
            customerEmail: guestEmail,
            customerPhone: guestPhone,
        } = req.body;

        let customerId = null;
        let customerName = '';
        let customerEmail = '';
        let customerPhone = '';

        if (req.user?.id) {
            const user = await User.findById(req.user.id)
                .select('name email phone')
                .lean();
            if (!user) {
                return sendError(
                    res,
                    HTTP_STATUS.UNAUTHORIZED,
                    'Authenticated user account not found.'
                );
            }
            customerId = user._id;
            customerName = user.name;
            customerEmail = user.email;
            customerPhone = user.phone || '';
        } else {
            customerName = String(guestName || '').trim();
            customerEmail = String(guestEmail || '').trim().toLowerCase();
            customerPhone = String(guestPhone || '').trim();
        }

        let linkedBooking = null;
        if (bookingId) {
            if (!req.user?.id) {
                return sendError(
                    res,
                    HTTP_STATUS.FORBIDDEN,
                    'Please log in to attach a booking to an issue report.'
                );
            }
            if (!mongoose.Types.ObjectId.isValid(bookingId)) {
                return sendError(
                    res,
                    HTTP_STATUS.BAD_REQUEST,
                    'Invalid booking reference.'
                );
            }

            linkedBooking = await Booking.findOne({
                _id: bookingId,
                user: req.user.id,
            }).select('_id');

            if (!linkedBooking) {
                return sendError(
                    res,
                    HTTP_STATUS.FORBIDDEN,
                    'You can only attach your own bookings to an issue report.'
                );
            }
        }

        const issueRef = generateIssueRef();
        let attachment = { url: null, fileId: null };

        if (req.file) {
            attachment = await uploadIssueAttachmentImage(req.file, issueRef);
            uploadedFileId = attachment.fileId;
        }

        const issue = await Issue.create({
            issueRef,
            customer: customerId,
            customerName,
            customerEmail,
            customerPhone,
            category: category.trim(),
            subject: subject.trim(),
            description: description.trim(),
            booking: linkedBooking?._id || null,
            attachment,
            status: 'Open',
        });

        uploadedFileId = null;

        void notifyNewIssueSubmitted(issue);

        const safeIssue = issue.toObject();
        delete safeIssue.adminNotes;

        return sendResponse(
            res,
            HTTP_STATUS.CREATED,
            'Your issue report has been submitted.',
            safeIssue
        );
    } catch (error) {
        if (uploadedFileId) {
            await deleteImage(uploadedFileId).catch(() => {});
        }
        next(error);
    }
};

export const getMyReports = async (req, res, next) => {
    try {
        const currentPage = Math.max(1, Number(req.query.page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

        const filter = { customer: req.user.id };

        const [reports, totalReports] = await Promise.all([
            Issue.find(filter)
                .populate('booking', 'pickupLocation dropLocation startDate status bookingType')
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit)
                .lean(),
            Issue.countDocuments(filter),
        ]);

        return sendResponse(res, HTTP_STATUS.OK, 'Your issue reports fetched', {
            reports,
            pagination: {
                totalReports,
                currentPage,
                totalPages: Math.ceil(totalReports / pageLimit),
                limit: pageLimit,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getMyReportById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid report ID');
        }

        const report = await Issue.findOne({
            _id: id,
            customer: req.user.id,
        })
            .populate('booking', 'pickupLocation dropLocation startDate endDate status bookingType totalPrice')
            .lean();

        if (!report) {
            return sendError(res, HTTP_STATUS.NOT_FOUND, 'Issue report not found');
        }

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Issue report fetched successfully',
            report
        );
    } catch (error) {
        next(error);
    }
};

export const getAllIssuesForAdmin = async (req, res, next) => {
    try {
        const { page = 1, limit = 15, status, category, search } = req.query;
        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 15));

        const filter = {};
        if (status) filter.status = status;
        if (category) filter.category = category;
        if (search?.trim()) {
            const safeRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                'i'
            );
            filter.$or = [
                { issueRef: safeRegex },
                { customerName: safeRegex },
                { customerEmail: safeRegex },
                { subject: safeRegex },
            ];
        }

        const [issues, totalIssues] = await Promise.all([
            Issue.find(filter)
                .select('+adminNotes')
                .populate('customer', 'name email phone')
                .populate('booking', 'pickupLocation dropLocation startDate status bookingType totalPrice')
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit)
                .lean(),
            Issue.countDocuments(filter),
        ]);

        return sendResponse(res, HTTP_STATUS.OK, 'Issues fetched successfully', {
            issues,
            pagination: {
                totalIssues,
                currentPage,
                totalPages: Math.ceil(totalIssues / pageLimit),
                limit: pageLimit,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getAdminIssueById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid issue ID');
        }

        const issue = await Issue.findById(id)
            .select('+adminNotes')
            .populate('customer', 'name email phone')
            .populate('booking')
            .lean();

        if (!issue) {
            return sendError(res, HTTP_STATUS.NOT_FOUND, 'Issue not found');
        }

        return sendResponse(res, HTTP_STATUS.OK, 'Issue details fetched', issue);
    } catch (error) {
        next(error);
    }
};

export const updateIssueByAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return sendError(res, HTTP_STATUS.BAD_REQUEST, 'Invalid issue ID');
        }

        const issue = await Issue.findById(id).select('+adminNotes');
        if (!issue) {
            return sendError(res, HTTP_STATUS.NOT_FOUND, 'Issue not found');
        }

        const { status, adminNotes, customerUpdateMessage } = req.body;
        const previousStatus = issue.status;
        const nextStatus = status || previousStatus;
        const trimmedUpdate =
            typeof customerUpdateMessage === 'string'
                ? customerUpdateMessage.trim()
                : '';

        if (status && status !== previousStatus) {
            issue.status = status;
            issue.statusUpdatedBy = req.user.id;
            issue.statusUpdatedAt = new Date();
        }

        if (adminNotes !== undefined) {
            issue.adminNotes = String(adminNotes).trim();
        }

        if (trimmedUpdate) {
            issue.customerUpdates.push({
                message: trimmedUpdate,
                status: nextStatus,
                createdAt: new Date(),
            });
        }

        await issue.save();

        if (status && status !== previousStatus || trimmedUpdate) {
            void notifyIssueStatusUpdated(issue, trimmedUpdate);
        }

        const updated = await Issue.findById(id)
            .select('+adminNotes')
            .populate('customer', 'name email phone')
            .populate('booking')
            .lean();

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Issue updated successfully',
            updated
        );
    } catch (error) {
        next(error);
    }
};
