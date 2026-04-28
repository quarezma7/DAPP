import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '@antigravity/types';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt.js';

export const authRouter = Router();

const RegisterSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z.string().regex(/^[2459]\d{7}$/, 'Invalid Tunisian phone'),
  email: z.string().email().optional(),
  password: z.string().min(8),
});

const LoginSchema = z.object({
  phone: z.string().regex(/^[2459]\d{7}$/),
  password: z.string().min(1),
});

// POST /auth/register
authRouter.post('/register', async (req: Request, res: Response) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { name, phone, email, password } = parsed.data;

  const existing = await User.findOne({ phone }).lean();
  if (existing) {
    res.status(409).json({ error: 'Phone number already registered' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, phone, email, passwordHash, role: 'customer' });

  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role });
  const refreshToken = signRefreshToken({ userId: user._id.toString() });

  res.status(201).json({ accessToken, refreshToken, user: { id: user._id, name, phone, role: user.role } });
});

// POST /auth/login
authRouter.post('/login', async (req: Request, res: Response) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { phone, password } = parsed.data;
  const user = await User.findOne({ phone });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role });
  const refreshToken = signRefreshToken({ userId: user._id.toString() });

  res.json({ accessToken, refreshToken, user: { id: user._id, name: user.name, phone: user.phone, role: user.role } });
});

// POST /auth/refresh
authRouter.post('/refresh', (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (!refreshToken) {
    res.status(400).json({ error: 'Refresh token required' });
    return;
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = signAccessToken({ userId: payload.userId, role: 'customer' });
    res.json({ accessToken });
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});
