import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { ordersRouter } from './routes/orders.js';

const app = express();
const PORT = Number(process.env['ORDER_SERVICE_PORT'] ?? 3003);

app.use(cors());
app.use(express.json());

app.use('/orders', ordersRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'order-service' });
});

const uri = process.env['MONGODB_URI'];
if (!uri) throw new Error('MONGODB_URI is not set');

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => console.log(`[order-service] Running on port ${PORT}`));
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[order-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

mongoose.connect(uri).then(() => startServer()).catch((err: unknown) => {
  console.error('[order-service] Startup error:', err);
  process.exit(1);
});
