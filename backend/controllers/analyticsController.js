import { isDBConnected } from '../config/db.js';
import { Chat } from '../models/Chat.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';

/** GET /api/analytics/:uid — personal productivity analytics */
export async function userAnalytics(req, res) {
  const { uid } = req.params;
  if (uid !== req.user.uid && !['admin', 'teacher'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (!isDBConnected()) {
    return res.json(emptyAnalytics());
  }

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [user, chats, tasks, weeklyChats] = await Promise.all([
    User.findOne({ uid }).lean(),
    Chat.countDocuments({ uid }),
    Task.find({ uid }).lean(),
    Chat.find({ uid, timestamp: { $gte: since } }).select('timestamp').lean(),
  ]);

  const completed = tasks.filter((t) => t.status === 'done').length;
  const byDay = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    const count = weeklyChats.filter(
      (c) => new Date(c.timestamp) >= d && new Date(c.timestamp) < next
    ).length;
    return { day: d.toLocaleDateString('en-US', { weekday: 'short' }), interactions: count };
  });

  const suggestions = buildSuggestions({ user, tasks, completed });

  res.json({
    xp: user?.xp ?? 0,
    level: user?.level ?? 'Student',
    streak: user?.streak ?? 0,
    studyMinutes: user?.studyMinutes ?? 0,
    chats,
    tasks: { total: tasks.length, completed, pending: tasks.length - completed },
    weekly: byDay,
    suggestions,
  });
}

function buildSuggestions({ user, tasks, completed }) {
  const out = [];
  const pending = tasks.length - completed;
  if (pending > 5) out.push('You have a lot of open tasks — try Focus Mode to clear 3 today.');
  if ((user?.streak ?? 0) === 0) out.push('Start a study streak today to earn bonus XP.');
  if ((user?.studyMinutes ?? 0) < 60) out.push('Aim for 60 focused minutes this week.');
  const urgent = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'done');
  if (urgent.length) out.push(`Prioritise ${urgent.length} urgent task(s) before anything else.`);
  if (!out.length) out.push('You are on track. Keep the momentum going, Luffy Master!');
  return out;
}

function emptyAnalytics() {
  return {
    xp: 0,
    level: 'Student',
    streak: 0,
    studyMinutes: 0,
    chats: 0,
    tasks: { total: 0, completed: 0, pending: 0 },
    weekly: Array.from({ length: 7 }).map((_, i) => ({
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      interactions: 0,
    })),
    suggestions: ['Connect MongoDB to start tracking your study analytics.'],
  };
}
