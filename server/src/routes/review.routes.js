import { Router } from 'express';
import {
    createReview,
    getAdminReviews,
    getMyReviews,
    getPublicReviews,
    moderateReview,
} from '../controllers/review.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
    createReviewValidator,
    moderateReviewValidator,
} from '../validators/review.validators.js';

const router = Router();

// Public approved reviews
router.get('/public', getPublicReviews);

// Customer endpoints
router.get('/my', verifyToken, getMyReviews);
router.post('/', verifyToken, createReviewValidator, validate, createReview);

// Admin moderation endpoints
router.get('/admin', verifyToken, authorizeRoles('admin'), getAdminReviews);
router.patch(
    '/admin/:id',
    verifyToken,
    authorizeRoles('admin'),
    moderateReviewValidator,
    validate,
    moderateReview
);

export default router;
