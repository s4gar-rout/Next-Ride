import { Router } from 'express';
import { registerValidator,loginValidator } from '../validators/auth.validators.js';
import { validate } from '../middlewares/validate.middleware.js';
import { registerUser,loginUser} from '../controllers/auth.controllers.js';

const router = Router();

router.post(
    '/register',
    registerValidator,
    validate,
    registerUser
);


router.post(
    '/login',
    loginValidator,
    validate,
    loginUser
);



export default router;