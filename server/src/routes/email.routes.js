import express from 'express';
import { testEmail } from '../controllers/email.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';

const router = express.Router();

router.post('/test', verifyToken, testEmail);

export default router;