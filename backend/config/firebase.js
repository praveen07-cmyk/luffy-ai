import admin from 'firebase-admin';
import { env } from './env.js';

let initialized = false;

/**
 * Initializes the Firebase Admin SDK from environment configuration.
 * Returns true if Firebase is available, false if it could not be configured
 * (in which case dev-auth fallback may be used).
 */
export function initFirebase() {
  if (initialized) return true;

  let credential;
  try {
    if (env.firebase.serviceAccount) {
      const parsed = JSON.parse(env.firebase.serviceAccount);
      if (parsed.private_key) parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      credential = admin.credential.cert(parsed);
    } else if (env.firebase.projectId && env.firebase.clientEmail && env.firebase.privateKey) {
      credential = admin.credential.cert({
        projectId: env.firebase.projectId,
        clientEmail: env.firebase.clientEmail,
        privateKey: env.firebase.privateKey,
      });
    }
  } catch (err) {
    console.error('[firebase] Failed to parse service account:', err.message);
  }

  if (!credential) {
    console.warn('[firebase] Admin SDK not configured — relying on dev-auth fallback');
    return false;
  }

  admin.initializeApp({ credential });
  initialized = true;
  console.log('[firebase] Admin SDK initialized');
  return true;
}

export function isFirebaseReady() {
  return initialized;
}

export async function verifyIdToken(idToken) {
  if (!initialized) throw new Error('Firebase Admin not initialized');
  return admin.auth().verifyIdToken(idToken);
}

export default admin;
