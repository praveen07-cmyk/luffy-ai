import { isDBConnected } from '../config/db.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const STATUSES = ['todo', 'in_progress', 'done'];

/** POST /api/tasks */
export async function createTask(req, res) {
  const title = (req.body?.title || '').toString().trim();
  if (!title) return res.status(400).json({ error: 'title is required' });
  if (!isDBConnected()) return res.status(503).json({ error: 'Database unavailable' });

  const task = await Task.create({
    uid: req.user.uid,
    title,
    notes: (req.body?.notes || '').toString(),
    priority: PRIORITIES.includes(req.body?.priority) ? req.body.priority : 'medium',
    deadline: req.body?.deadline ? new Date(req.body.deadline) : null,
  });
  res.status(201).json({ task });
}

/** GET /api/tasks/:uid */
export async function getTasks(req, res) {
  const { uid } = req.params;
  if (uid !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (!isDBConnected()) return res.json({ tasks: [] });
  const tasks = await Task.find({ uid }).sort({ createdAt: -1 }).lean();
  res.json({ tasks });
}

/** PATCH /api/tasks/:id */
export async function updateTask(req, res) {
  if (!isDBConnected()) return res.status(503).json({ error: 'Database unavailable' });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.uid !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { title, notes, priority, status, deadline } = req.body || {};
  if (title !== undefined) task.title = String(title);
  if (notes !== undefined) task.notes = String(notes);
  if (priority && PRIORITIES.includes(priority)) task.priority = priority;
  if (deadline !== undefined) task.deadline = deadline ? new Date(deadline) : null;
  if (status && STATUSES.includes(status)) {
    const wasDone = task.status === 'done';
    task.status = status;
    if (status === 'done' && !wasDone) {
      task.completedAt = new Date();
      if (isDBConnected()) await User.updateOne({ uid: task.uid }, { $inc: { xp: 20 } });
    }
    if (status !== 'done') task.completedAt = null;
  }
  await task.save();
  res.json({ task });
}

/** DELETE /api/tasks/:id */
export async function deleteTask(req, res) {
  if (!isDBConnected()) return res.status(503).json({ error: 'Database unavailable' });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.uid !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  await task.deleteOne();
  res.json({ ok: true });
}
