/**
 * @file main.ts
 * @app api
 *
 * Express application entry point.
 *
 * This API serves the React app (apps/web) and uses the same types
 * from @nx-todo/shared-types — that's the power of the monorepo!
 * Both frontend and backend stay in sync with zero effort.
 *
 * ─── Storage Options ─────────────────────────────────────────────────────
 * By default, todos are stored in memory (great for demos / learning).
 * To switch to MongoDB, set the MONGODB_URI environment variable.
 * ─────────────────────────────────────────────────────────────────────────
 */
import express from 'express';
import cors from 'cors';
import { todoRouter } from './app/routes/todo.routes';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3333;
const HOST = process.env.HOST ?? 'localhost';

// ─── Middleware ───────────────────────────────────────────────────────────

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:4200',
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (development only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/todos', todoRouter);

// ─── 404 Handler ──────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ─── Error Handler ────────────────────────────────────────────────────────

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('[Error]', err.message);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
);

// ─── Start ────────────────────────────────────────────────────────────────

app.listen(PORT, HOST, () => {
  console.log(`
  ┌──────────────────────────────────────────────┐
  │         NX Todo API — Express Server          │
  ├──────────────────────────────────────────────┤
  │  URL:  http://${HOST}:${PORT}                │
  │  Env:  ${process.env.NODE_ENV ?? 'development'}                        │
  │  Mode: In-memory storage                      │
  └──────────────────────────────────────────────┘
  `);
});
