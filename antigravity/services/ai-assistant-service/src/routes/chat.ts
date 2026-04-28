import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { runMcpAgent } from '../agent/mcpAgent.js';
import {
  getOrCreateSession,
  appendMessage,
  type ChatMessage,
} from '../history/sessionStore.js';

export const chatRouter = Router();

const ChatSchema = z.object({
  message: z.string().min(1).max(1000),
  sessionId: z.string().optional(),
});

// POST /chat
chatRouter.post('/', async (req: Request, res: Response) => {
  const parsed = ChatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { message, sessionId = randomUUID() } = parsed.data;
  const history = getOrCreateSession(sessionId);

  // Append user message
  const userMsg: ChatMessage = { role: 'user', content: message, timestamp: new Date() };
  appendMessage(sessionId, userMsg);

  try {
    const { reply, toolsUsed, sources } = await runMcpAgent(
      message,
      history.slice(-20).map((m) => ({ role: m.role, content: m.content }))
    );

    const assistantMsg: ChatMessage = {
      role: 'assistant',
      content: reply,
      timestamp: new Date(),
    };
    appendMessage(sessionId, assistantMsg);

    res.json({ reply, toolsUsed, sources, sessionId });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'AI error';
    console.error('[ai-assistant] Error:', err);
    res.status(500).json({ error: errMsg });
  }
});
