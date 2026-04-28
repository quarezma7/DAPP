import { Router, type Request, type Response } from 'express';
import { getConnectionState, getMessageLogs, disconnectBaileys } from '../baileys/connection.js';

export const statusRouter = Router();

// GET /status
statusRouter.get('/', (_req: Request, res: Response) => {
  const state = getConnectionState();
  res.json(state);
});

// GET /logs
statusRouter.get('/logs', (_req: Request, res: Response) => {
  res.json(getMessageLogs());
});

// POST /status/disconnect
statusRouter.post('/disconnect', (_req: Request, res: Response) => {
  disconnectBaileys();
  res.json({ success: true });
});
