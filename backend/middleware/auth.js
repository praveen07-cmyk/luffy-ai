import { env } from '../config/env.js';
import { isFirebaseReady, verifyIdToken } from '../config/firebase.js';
import { User } from '../models/User.js';
import { isDBConnected } from '../config/db.js';

function getToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

/**
 * Resolves the authenticated user from the Firebase ID token.
 * Falls back to a deterministic dev user when ALLOW_DEV_AUTH is enabled and
 * Firebase is not configured, so the app is usable before credentials exist.
 */
export async function authenticate(req, res, next) {
  try {
    const token = getToken(req);

    let decoded;
    if (token && isFirebaseReady()) {
      decoded = await verifyIdToken(token);
    } else if (env.allowDevAuth) {
      // Dev fallback: trust a base64 JSON payload OR a static dev identity.
      decoded = parseDevToken(token);
    } else {
      return res.status(401).json({ error: 'Missing or invalid authentication token' });
    }

    req.auth = {
      uid: decoded.uid,
      email: (decoded.email || '').toLowerCase(),
      name: decoded.name || decoded.displayName || '',
      photoURL: decoded.picture || decoded.photoURL || '',
      provider: decoded.firebase?.sign_in_provider || decoded.provider || 'dev',
    };

    req.user = await upsertUser(req.auth);
    return next();
  } catch (err) {
    console.error('[auth] verification failed:', err.message);
    return res.status(401).json({ error: 'Authentication failed' });
  }
}

function parseDevToken(token) {
  if (token) {
    try {
      const json = JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
      if (json.uid) return json;
    } catch {
      /* not a dev payload, ignore */
    }
  }
  return {
    uid: 'dev-user',
    email: 'dev@luffy.ai',
    name: 'Dev Student',
    provider: 'dev',
  };
}

/**
 * Creates or updates the Mongo user record and applies admin promotion +
 * basic daily streak logic. Returns a plain object even when DB is offline.
 */
async function upsertUser(auth) {
  const base = {
    uid: auth.uid,
    email: auth.email,
    name: auth.name,
    photoURL: auth.photoURL,
    provider: auth.provider,
    role: env.adminEmails.includes(auth.email) ? 'admin' : 'student',
  };

  if (!isDBConnected()) {
    return { ...base, xp: 0, level: 'Student', streak: 0, badges: [] };
  }

  let user = await User.findOne({ uid: auth.uid });
  if (!user) {
    user = await User.create(base);
  } else {
    // Keep profile fresh; never downgrade an explicitly assigned role.
    user.name = auth.name || user.name;
    user.photoURL = auth.photoURL || user.photoURL;
    if (env.adminEmails.includes(auth.email) && user.role !== 'admin') {
      user.role = 'admin';
    }
    applyStreak(user);
    await user.save();
  }
  return user;
}

function applyStreak(user) {
  const now = new Date();
  const last = user.lastActiveAt ? new Date(user.lastActiveAt) : null;
  user.lastActiveAt = now;
  if (!last) {
    user.streak = 1;
    return;
  }
  const dayMs = 24 * 60 * 60 * 1000;
  const diffDays = Math.floor(
    (startOfDay(now) - startOfDay(last)) / dayMs
  );
  if (diffDays === 1) user.streak += 1;
  else if (diffDays > 1) user.streak = 1;
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

/** Restricts a route to one of the provided roles. */
export function requireRole(...roles) {
  return (req, res, next) => {
    const role = req.user?.role || 'student';
    if (!roles.includes(role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    return next();
  };
}

export default authenticate;
