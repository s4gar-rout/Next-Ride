import { Router } from 'express';
import { getAdminDashboardStats } from '../controllers/admin.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();

router.use(verifyToken, authorizeRoles('admin'));

router.get('/stats', getAdminDashboardStats);

export default router;
