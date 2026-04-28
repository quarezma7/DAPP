import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth.js';
import { usersRouter } from './routes/users.js';

const app = express();
const PORT = Number(process.env['AUTH_SERVICE_PORT'] ?? 3001);

app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRouter);
app.use('/users', usersRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auth-service' });
});

// Connect DB then start
const uri = process.env['MONGODB_URI'];
if (!uri) throw new Error('MONGODB_URI is not set');

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => {
    console.log(`[auth-service] Running on port ${PORT}`);
  });
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[auth-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

mongoose
  .connect(uri)
  .then(() => {
    console.log('[auth-service] MongoDB connected');
    startServer();
  })
  .catch((err: unknown) => {
    console.error('[auth-service] Startup error:', err);
    process.exit(1);
  });
