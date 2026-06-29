import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  listUsers,
  updateUserRole,
  analytics,
  aiLogs,
} from '../controllers/adminController.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/users', listUsers);
router.patch('/users/:uid/role', updateUserRole);
router.get('/analytics', analytics);
router.get('/logs', aiLogs);

export default router;
