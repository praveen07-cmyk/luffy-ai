import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects to MongoDB Atlas using MONGODB_URI.
 * If no URI is configured, falls back to an in-memory MongoDB so the app
 * still boots in local development. Data is NOT persisted in that mode.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);

  if (env.mongoUri) {
    try {
      await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log('[db] Connected to MongoDB Atlas');
      return mongoose.connection;
    } catch (err) {
      if (env.isProd) throw err;
      console.error(`[db] MongoDB connection failed: ${err.message}`);
      console.warn('[db] Continuing in degraded mode (DB-backed routes return empty data)');
      return null;
    }
  }

  console.warn('[db] MONGODB_URI not set — attempting in-memory MongoDB (dev only)');
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri(), { dbName: 'luffy_ai' });
    console.log('[db] Connected to in-memory MongoDB');
    return mongoose.connection;
  } catch (err) {
    console.warn(
      '[db] In-memory MongoDB unavailable (install mongodb-memory-server to enable). ' +
        'Running with a stub connection — DB-backed routes will return empty data.'
    );
    return null;
  }
}

export function isDBConnected() {
  return mongoose.connection?.readyState === 1;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

export default connectDB;
