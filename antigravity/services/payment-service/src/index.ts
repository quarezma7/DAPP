import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Order } from '@antigravity/types';

/**
 * Payment Service — COD (Cash on Delivery) tracking ONLY
 * No Stripe, no online payments. Ever.
 */
const app = express();
const PORT = process.env['PAYMENT_SERVICE_PORT'] ?? 3004;

app.use(cors());
app.use(express.json());

// GET /cod/status/:orderId — get COD payment status
app.get('/cod/status/:orderId', async (req, res) => {
  const order = await Order.findOne({
    $or: [
      { orderNumber: req.params['orderId'] },
      { _id: req.params['orderId']?.match(/^[0-9a-fA-F]{24}$/) ? req.params['orderId'] : null },
    ],
  })
    .select('orderNumber status total customerName createdAt')
    .lean();

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  res.json({
    orderNumber: order.orderNumber,
    paymentMethod: 'COD',
    paymentStatus: order.status === 'delivered' ? 'collected' : 'pending_collection',
    total: order.total,
    currency: 'DT',
    customerName: order.customerName,
    orderStatus: order.status,
    createdAt: order.createdAt,
  });
});

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'payment-service', method: 'COD_ONLY' }));

const uri = process.env['MONGODB_URI'];
if (!uri) throw new Error('MONGODB_URI is not set');

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => console.log(`[payment-service] Running on port ${PORT} — COD only`));
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[payment-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

mongoose.connect(uri).then(() => startServer());

