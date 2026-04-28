import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { Order, TUNISIAN_GOVERNORATES, type OrderStatus } from '@antigravity/types';
import { publishEvent } from '../redis/publisher.js';

export const ordersRouter = Router();

const CreateOrderSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().regex(/^[2459]\d{7}$/, 'Invalid Tunisian phone'),
  governorate: z.enum(TUNISIAN_GOVERNORATES),
  address: z.string().min(5),
  deliveryTimePreference: z.enum(['morning', 'afternoon']),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      price: z.number().min(0),
      quantity: z.number().int().min(1),
    })
  ).min(1),
  subtotal: z.number().min(0),
  deliveryFee: z.number().min(0),
  total: z.number().min(0),
  deliveryNotes: z.string().optional(),
  userId: z.string().optional(),
});

// POST /orders — create order (COD only)
ordersRouter.post('/', async (req: Request, res: Response) => {
  const parsed = CreateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const data = parsed.data;

  const order = await Order.create({
    ...data,
    status: 'pending',
    statusHistory: [{ status: 'pending', timestamp: new Date() }],
    whatsappSent: false,
  });

  // Publish Redis event
  await publishEvent('order.created', {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    total: order.total,
    governorate: order.governorate,
  });

  res.status(201).json(order);
});

// GET /orders/:id
ordersRouter.get('/:id', async (req: Request, res: Response) => {
  const order = await Order.findOne({
    $or: [
      { _id: req.params['id']?.match(/^[0-9a-fA-F]{24}$/) ? req.params['id'] : null },
      { orderNumber: req.params['id'] },
    ],
  }).lean();

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  res.json(order);
});

// GET /orders — admin list with filters
ordersRouter.get('/', async (req: Request, res: Response) => {
  const { status, governorate, phone, page = '1', limit = '20' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {};
  if (status) filter['status'] = status;
  if (governorate) filter['governorate'] = governorate;
  if (phone) filter['customerPhone'] = phone;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, parseInt(limit, 10));

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

// PATCH /orders/:id/status — update status
ordersRouter.patch('/:id/status', async (req: Request, res: Response) => {
  const { status, note, carrier, trackingNumber, adminNotes } = req.body as {
    status?: OrderStatus;
    note?: string;
    carrier?: string;
    trackingNumber?: string;
    adminNotes?: string;
  };

  if (!status) {
    res.status(400).json({ error: 'status is required' });
    return;
  }

  const update: Record<string, unknown> = {
    status,
    $push: {
      statusHistory: { status, timestamp: new Date(), note },
    },
  };

  if (carrier) update['carrier'] = carrier;
  if (trackingNumber) update['trackingNumber'] = trackingNumber;
  if (adminNotes) update['adminNotes'] = adminNotes;

  const order = await Order.findByIdAndUpdate(req.params['id'], update, { new: true }).lean();

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  // Emit Redis event for status change
  await publishEvent(`order.${status}`, {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    total: order.total,
    carrier: order.carrier,
    trackingNumber: order.trackingNumber,
  });

  res.json(order);
});
