import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { productsRouter } from './routes/products.js';
import { uploadRouter } from './routes/upload.js';

const app = express();
const PORT = Number(process.env['PRODUCT_SERVICE_PORT'] ?? 3002);

app.use(cors());
app.use(express.json());

app.use('/products', productsRouter);
app.use('/upload', uploadRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'product-service' });
});

const uri = process.env['MONGODB_URI'];
if (!uri) throw new Error('MONGODB_URI is not set');

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => console.log(`[product-service] Running on port ${PORT}`));
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[product-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

mongoose.connect(uri).then(() => startServer()).catch((err: unknown) => {
  console.error('[product-service] Startup error:', err);
  process.exit(1);
});
