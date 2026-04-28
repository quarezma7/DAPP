import { Router, type Request, type Response } from 'express';
import { getHistory } from '../history/sessionStore.js';

export const historyRouter = Router();

// GET /history/:sessionId
historyRouter.get('/:sessionId', (req: Request, res: Response) => {
  const { sessionId } = req.params;
  if (!sessionId) {
    res.status(400).json({ error: 'sessionId required' });
    return;
  }

  const history = getHistory(sessionId);
  res.json({ sessionId, messages: history });
});
