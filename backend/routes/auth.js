import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { verify, me, logStudy } from '../controllers/authController.js';

const router = Router();

router.post('/verify', authenticate, verify);
router.get('/me', authenticate, me);
router.patch('/study', authenticate, logStudy);

export default router;
