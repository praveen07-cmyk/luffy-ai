import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { sendMessage, getHistory, clearHistory } from '../controllers/chatController.js';

const router = Router();

router.post('/', authenticate, sendMessage);
router.get('/history/:uid', authenticate, getHistory);
router.delete('/history/:uid', authenticate, clearHistory);

export default router;
