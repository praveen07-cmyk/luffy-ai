import { isDBConnected } from '../config/db.js';
import { User } from '../models/User.js';
import { Chat } from '../models/Chat.js';
import { Task } from '../models/Task.js';

/** GET /api/admin/users */
export async function listUsers(req, res) {
  if (!isDBConnected()) return res.json({ users: [] });
  const users = await User.find().sort({ createdAt: -1 }).limit(500).lean();
  res.json({ users });
}

/** PATCH /api/admin/users/:uid/role */
export async function updateUserRole(req, res) {
  const { role } = req.body || {};
  if (!['student', 'teacher', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  if (!isDBConnected()) return res.status(503).json({ error: 'Database unavailable' });
  const user = await User.findOneAndUpdate(
    { uid: req.params.uid },
    { role },
    { new: true }
  );
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
}

/** GET /api/admin/analytics — system-wide stats */
export async function analytics(req, res) {
  if (!isDBConnected()) {
    return res.json({
      totals: { users: 0, chats: 0, tasks: 0 },
      roles: {},
      topUsers: [],
      recentChats: [],
    });
  }

  const [users, chats, tasks, roleAgg, topUsers, recentChats] = await Promise.all([
    User.countDocuments(),
    Chat.countDocuments(),
    Task.countDocuments(),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    User.find().sort({ xp: -1 }).limit(10).select('name email role xp level streak').lean(),
    Chat.find().sort({ timestamp: -1 }).limit(20).lean(),
  ]);

  const roles = roleAgg.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {});
  res.json({
    totals: { users, chats, tasks },
    roles,
    topUsers,
    recentChats,
  });
}

/** GET /api/admin/logs — recent AI logs */
export async function aiLogs(req, res) {
  if (!isDBConnected()) return res.json({ logs: [] });
  const limit = Math.min(200, Number(req.query.limit) || 100);
  const logs = await Chat.find().sort({ timestamp: -1 }).limit(limit).lean();
  res.json({ logs });
}
