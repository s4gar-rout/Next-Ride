import express from 'express';
import { rateLimit } from 'express-rate-limit';
import {
    createIssue,
    getAdminIssueById,
    getAllIssuesForAdmin,
    getMyReportById,
    getMyReports,
    updateIssueByAdmin,
} from '../controllers/issue.controller.js';
import {
    optionalVerifyToken,
    verifyToken,
} from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { uploadIssueAttachment } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
    createIssueValidator,
    updateIssueAdminValidator,
} from '../validators/issue.validators.js';

const router = express.Router();

const issueSubmissionRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many issue reports submitted. Please try again later.',
        errors: null,
    },
});

// Public / Authenticated: submit an issue report
router.post(
    '/',
    issueSubmissionRateLimit,
    optionalVerifyToken,
    uploadIssueAttachment,
    createIssueValidator,
    validate,
    createIssue
);

// Authenticated customer: list and view own reports
router.get('/my-reports', verifyToken, getMyReports);
router.get('/my-reports/:id', verifyToken, getMyReportById);

// Admin: list, view, and update all issues
router.get(
    '/admin',
    verifyToken,
    authorizeRoles('admin'),
    getAllIssuesForAdmin
);
router.get(
    '/admin/:id',
    verifyToken,
    authorizeRoles('admin'),
    getAdminIssueById
);
router.patch(
    '/admin/:id',
    verifyToken,
    authorizeRoles('admin'),
    updateIssueAdminValidator,
    validate,
    updateIssueByAdmin
);

export default router;
