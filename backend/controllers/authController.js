import { isDBConnected } from '../config/db.js';
import { User } from '../models/User.js';

/**
 * POST /api/auth/verify
 * The token is verified in middleware; this returns the resolved profile.
 */
export async function verify(req, res) {
  const u = req.user;
  res.json({
    user: {
      uid: u.uid,
      name: u.name,
      email: u.email,
      photoURL: u.photoURL,
      role: u.role,
      xp: u.xp ?? 0,
      level: u.level ?? 'Student',
      streak: u.streak ?? 0,
      badges: u.badges ?? [],
      studyMinutes: u.studyMinutes ?? 0,
    },
  });
}

/** GET /api/auth/me — current profile */
export async function me(req, res) {
  return verify(req, res);
}

/** PATCH /api/auth/study — log study minutes and award XP */
export async function logStudy(req, res) {
  const minutes = Math.max(0, Math.min(600, Number(req.body?.minutes) || 0));
  if (!isDBConnected()) {
    return res.json({ ok: true, xpAwarded: minutes, persisted: false });
  }
  const user = await User.findOne({ uid: req.user.uid });
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.studyMinutes += minutes;
  user.addXp(Math.round(minutes * 1.5));
  await user.save();
  res.json({ ok: true, xp: user.xp, level: user.level, studyMinutes: user.studyMinutes });
}
