import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, getMongoConnectionState } from './server/db/mongo.ts';
import { authRouter } from './server/routes/auth.ts';
import { catalogRouter } from './server/routes/catalog.ts';
import { libraryRouter } from './server/routes/library.ts';
import { userFeaturesRouter } from './server/routes/userFeatures.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '3mb' }));
  app.use(express.urlencoded({ extended: true, limit: '3mb' }));

  app.get('/api/health', async (_req, res) => {
    const state = getMongoConnectionState();
    if (!state.connected && state.configured) {
      try {
        await getDb();
      } catch {
        // state updated internally
      }
    }
    const updated = getMongoConnectionState();
    res.status(updated.connected ? 200 : 503).json({
      success: updated.connected,
      database: 'mongodb',
      ...updated,
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/books', catalogRouter);
  app.use('/api', libraryRouter);
  app.use('/api', userFeaturesRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  // Attempt eager MongoDB connection at startup without crashing server if URI is pending
  if (process.env.MONGODB_URI?.trim()) {
    getDb()
      .then(() => {
        console.log('[LibraX] Connected to MongoDB Atlas and ensured schemas, indexes & seed data.');
      })
      .catch((err) => {
        console.warn('[LibraX] MongoDB connection warning:', err instanceof Error ? err.message : err);
      });
  } else {
    console.warn('[LibraX] MONGODB_URI is not set. Configure MONGODB_URI in Secrets to enable MongoDB Atlas.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LibraX] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[LibraX] Fatal startup error:', err);
  process.exit(1);
});
