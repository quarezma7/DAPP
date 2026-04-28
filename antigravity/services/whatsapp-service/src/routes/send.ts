import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { sendWhatsAppMessage, sendWhatsAppTemplate } from '../baileys/connection.js';
import { TEMPLATES, type TemplateName, type TemplateVariables } from '../templates/messages.js';

export const sendRouter = Router();

const SendMessageSchema = z.object({
  phone: z.string().regex(/^[2459]\d{7}$/, 'Invalid Tunisian phone'),
  message: z.string().min(1),
});

const SendTemplateSchema = z.object({
  phone: z.string().regex(/^[2459]\d{7}$/, 'Invalid Tunisian phone'),
  template: z.string(),
  variables: z.record(z.string()),
});

// POST /send
sendRouter.post('/', async (req: Request, res: Response) => {
  const parsed = SendMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  try {
    await sendWhatsAppMessage(parsed.data.phone, parsed.data.message);
    res.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// POST /send/template
sendRouter.post('/template', async (req: Request, res: Response) => {
  const parsed = SendTemplateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { phone, template, variables } = parsed.data;
  const templateFn = TEMPLATES[template as TemplateName];

  if (!templateFn) {
    res.status(400).json({ error: `Unknown template: ${template}` });
    return;
  }

  try {
    const message = templateFn(variables as unknown as TemplateVariables);
    await sendWhatsAppTemplate(phone, template, message);
    res.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});
