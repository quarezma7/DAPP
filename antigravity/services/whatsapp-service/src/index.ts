import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initBaileys } from './baileys/connection.js';
import { sendRouter } from './routes/send.js';
import { statusRouter } from './routes/status.js';
import { startRedisConsumer } from './redis/consumer.js';

const app = express();
const PORT = process.env['WHATSAPP_SERVICE_PORT'] ?? 3007;

app.use(cors());
app.use(express.json());

app.use('/send', sendRouter);
app.use('/status', statusRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'whatsapp-service' });
});

async function main(): Promise<void> {
  await initBaileys();
  await startRedisConsumer();

  function startServer(retries = 0): void {
    const server = app.listen(PORT, () => console.log(`[whatsapp-service] Running on port ${PORT}`));
    server.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE' && retries < 5) {
        console.warn(`[whatsapp-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
        setTimeout(() => startServer(retries + 1), 3000);
      } else { throw err; }
    });
  }
  startServer();
}

main().catch((err: unknown) => {
  console.error('[whatsapp-service] Startup error:', err);
  process.exit(1);
});
