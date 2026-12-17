
import { Router } from 'express';

import { createBooking } from '../controllers/booking.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { createBookingValidator } from '../validators/booking.validators.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

router.post(
    '/',
    verifyToken,
    createBookingValidator,
    validate,
    createBooking
);

export default router;
