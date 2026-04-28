import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { Product } from '@antigravity/types';

export const productsRouter = Router();

const CreateProductSchema = z.object({
  name: z.object({ ar: z.string().min(1), fr: z.string().min(1) }),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.object({ ar: z.string().min(1), fr: z.string().min(1) }),
  price: z.number().min(0),
  images: z.array(z.string().url()).min(1),
  category: z.string().min(1),
  sku: z.string().min(1),
  currentStock: z.number().int().min(0),
  isActive: z.boolean().default(true),
});

// GET /products
productsRouter.get('/', async (req: Request, res: Response) => {
  const { category, search, inStock, sort = 'createdAt', page = '1', limit = '20' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = { isActive: true };
  if (category) filter['category'] = category;
  if (inStock === 'true') filter['$expr'] = { $gt: [{ $subtract: ['$currentStock', '$reservedStock'] }, 0] };

  if (search) {
    filter['$or'] = [
      { 'name.ar': { $regex: search, $options: 'i' } },
      { 'name.fr': { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    createdAt: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    popular: { soldCount: -1 },
  };

  const sortQuery = sortMap[sort] ?? { createdAt: -1 };
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, parseInt(limit, 10));

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortQuery).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ products, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

// GET /products/:slug
productsRouter.get('/:slug', async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params['slug'], isActive: true }).lean();
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json(product);
});

// POST /products (admin only — auth checked by gateway in prod)
productsRouter.post('/', async (req: Request, res: Response) => {
  const parsed = CreateProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const product = await Product.create(parsed.data);
  res.status(201).json(product);
});

// PATCH /products/:id/stock
productsRouter.patch('/:id/stock', async (req: Request, res: Response) => {
  const { currentStock } = req.body as { currentStock?: unknown };
  const stockNum = Number(currentStock);
  if (isNaN(stockNum) || stockNum < 0) {
    res.status(400).json({ error: 'Invalid stock value' });
    return;
  }

  const product = await Product.findByIdAndUpdate(
    req.params['id'],
    { currentStock: stockNum },
    { new: true }
  ).lean();

  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  res.json(product);
});

// DELETE /products/:id
productsRouter.delete('/:id', async (req: Request, res: Response) => {
  await Product.findByIdAndUpdate(req.params['id'], { isActive: false });
  res.json({ success: true });
});
