import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { userAnalytics } from '../controllers/analyticsController.js';

const router = Router();

router.get('/:uid', authenticate, userAnalytics);

export default router;
