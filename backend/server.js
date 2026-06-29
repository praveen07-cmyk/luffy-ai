import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { initFirebase, isFirebaseReady } from './config/firebase.js';
import { isAIConfigured } from './utils/ai.js';
import { notFound, errorHandler } from './middleware/error.js';

import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import taskRoutes from './routes/tasks.js';
import adminRoutes from './routes/admin.js';
import analyticsRoutes from './routes/analytics.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.isProd ? 'combined' : 'dev'));

const allowAll = env.clientOrigins.includes('*');
app.use(
  cors({
    origin: allowAll ? true : env.clientOrigins,
    credentials: true,
  })
);

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

app.get('/', (req, res) => {
  res.json({ name: 'LUFFY AI API', status: 'online', docs: '/api/health' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
    firebase: isFirebaseReady(),
    ai: isAIConfigured(),
    devAuth: env.allowDevAuth,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  initFirebase();
  await connectDB();
  app.listen(env.port, () => {
    console.log(`\n🚀 LUFFY AI API running on http://localhost:${env.port}`);
    console.log(`   Firebase: ${isFirebaseReady() ? 'ready' : 'dev-auth fallback'}`);
    console.log(`   OpenAI:   ${isAIConfigured() ? 'ready' : 'rule-based fallback'}`);
    console.log(`   DevAuth:  ${env.allowDevAuth ? 'ENABLED (dev only)' : 'disabled'}\n`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
