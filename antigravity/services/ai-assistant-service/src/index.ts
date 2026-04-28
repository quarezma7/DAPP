import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { chatRouter } from './routes/chat.js';
import { historyRouter } from './routes/history.js';

const app = express();
const PORT = process.env['AI_ASSISTANT_PORT'] ?? 3008;

app.use(cors());
app.use(express.json());

// Rate limit: 30 req/min per IP
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    message: { error: 'Too many requests, please try again later' },
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use('/chat', chatRouter);
app.use('/history', historyRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-assistant-service' });
});

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => console.log(`[ai-assistant] Running on port ${PORT}`));
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[ai-assistant] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

startServer();
