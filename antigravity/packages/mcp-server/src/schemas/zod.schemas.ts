import { z } from 'zod';
import { TUNISIAN_GOVERNORATES, ORDER_STATUSES } from '@antigravity/types';

export const QueryOrdersInput = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  userId: z.string().optional(),
  governorate: z.enum(TUNISIAN_GOVERNORATES).optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

const ProductStockBase = z.object({
  productId: z.string().optional(),
  sku: z.string().optional(),
});

export const GetProductStockInput = ProductStockBase.refine(
  (d) => d.productId !== undefined || d.sku !== undefined,
  {
    message: 'Either productId or sku must be provided',
  }
);

export { ProductStockBase };

export const AnalyzeRevenueInput = z.object({
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});


export const GetAiInsightInput = z.object({
  question: z.string().min(1).max(500),
});

export const GetDeliveryStatusInput = z.object({
  orderId: z.string().min(1),
});
