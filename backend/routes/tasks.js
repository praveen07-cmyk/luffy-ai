import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';

const router = Router();

router.post('/', authenticate, createTask);
router.get('/:uid', authenticate, getTasks);
router.patch('/:id', authenticate, updateTask);
router.delete('/:id', authenticate, deleteTask);

export default router;
