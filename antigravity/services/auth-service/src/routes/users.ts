import { Router, type Request, type Response } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { User } from '@antigravity/types';

export const usersRouter = Router();

// GET /users/me
usersRouter.get('/me', authenticate, async (req: Request, res: Response) => {
  const user = await User.findById(req.user?.userId)
    .select('-passwordHash')
    .lean();

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json(user);
});
