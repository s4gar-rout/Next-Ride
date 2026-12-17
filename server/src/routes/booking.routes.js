
import { Router } from 'express';

import { createBooking,getMyBookings,getBookingById,cancelBooking,getAllBookings } from '../controllers/booking.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { createBookingValidator } from '../validators/booking.validators.js';
import { validate } from '../middlewares/validate.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
const router = Router();

router.post(
    '/',
    verifyToken,
    createBookingValidator,
    validate,
    createBooking
);


router.get(
    '/my-bookings',
    verifyToken,
    getMyBookings
);


router.get(
    '/:id',
    verifyToken,
    getBookingById
);


router.patch(
    '/:id/cancel',
    verifyToken,
    cancelBooking
);



router.get(
    '/',
    verifyToken,
    authorizeRoles('admin'),
    getAllBookings
);

export default router;
