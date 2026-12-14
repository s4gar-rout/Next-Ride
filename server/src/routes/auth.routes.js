import { Router } from 'express';
import { registerValidator } from '../validators/auth.validators.js';
import { validate } from '../middlewares/validate.middleware.js';
import { registerUser } from '../controllers/auth.controllers.js';

const router = Router();

router.post(
    '/register',
    registerValidator,
    validate,
    registerUser
);

export default router;