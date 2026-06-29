import { isDBConnected } from '../config/db.js';
import { Chat } from '../models/Chat.js';
import { User } from '../models/User.js';
import { generateReply, isAIConfigured } from '../utils/ai.js';

const HISTORY_CONTEXT = 8;

/**
 * POST /api/chat
 * Body: { message, mode }
 * Retrieves recent history for context, generates a reply, persists the turn.
 */
export async function sendMessage(req, res) {
  const message = (req.body?.message || '').toString().trim();
  const mode = ['general', 'homework', 'exam'].includes(req.body?.mode)
    ? req.body.mode
    : 'general';

  if (!message) return res.status(400).json({ error: 'message is required' });

  let history = [];
  if (isDBConnected()) {
    history = (
      await Chat.find({ uid: req.user.uid }).sort({ timestamp: -1 }).limit(HISTORY_CONTEXT)
    )
      .reverse()
      .map((c) => ({ message: c.message, response: c.response }));
  }

  const { response, source } = await generateReply({
    message,
    history,
    mode,
    user: req.user,
  });

  let saved = null;
  if (isDBConnected()) {
    saved = await Chat.create({ uid: req.user.uid, message, response, mode, source });
    // Reward engagement with a little XP.
    await User.updateOne({ uid: req.user.uid }, { $inc: { xp: 5 } });
  }

  res.json({
    id: saved?._id,
    response,
    source,
    mode,
    aiEnabled: isAIConfigured(),
    timestamp: saved?.timestamp || new Date(),
  });
}

/** GET /api/chat/history/:uid */
export async function getHistory(req, res) {
  const { uid } = req.params;
  // Users can only read their own history unless admin.
  if (uid !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (!isDBConnected()) return res.json({ history: [] });

  const limit = Math.min(200, Number(req.query.limit) || 100);
  const history = await Chat.find({ uid }).sort({ timestamp: 1 }).limit(limit).lean();
  res.json({ history });
}

/** DELETE /api/chat/history/:uid — clear conversation memory */
export async function clearHistory(req, res) {
  const { uid } = req.params;
  if (uid !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  if (!isDBConnected()) return res.json({ deleted: 0 });
  const result = await Chat.deleteMany({ uid });
  res.json({ deleted: result.deletedCount });
}
