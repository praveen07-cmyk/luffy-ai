import dotenv from 'dotenv';

dotenv.config();

const bool = (v, fallback = false) => {
  if (v === undefined || v === null || v === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
};

const list = (v) =>
  (v || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  clientOrigins: list(process.env.CLIENT_ORIGIN || 'http://localhost:5173'),
  mongoUri: process.env.MONGODB_URI || '',
  firebase: {
    serviceAccount: process.env.FIREBASE_SERVICE_ACCOUNT || '',
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  },
  openaiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  allowDevAuth: bool(process.env.ALLOW_DEV_AUTH, true),
  adminEmails: list(process.env.ADMIN_EMAILS).map((e) => e.toLowerCase()),
};

export default env;
