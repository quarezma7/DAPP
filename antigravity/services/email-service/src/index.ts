import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import { z } from 'zod';

const app = express();
const PORT = process.env['EMAIL_SERVICE_PORT'] ?? 3005;

app.use(cors());
app.use(express.json());

// Gmail SMTP configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env['GMAIL_USER'],
    pass: process.env['GMAIL_APP_PASSWORD'], // Use App Password if 2FA is on
  },
});

const FROM = process.env['EMAIL_FROM'] ?? 'SilYaz <noreply@silyaz.tn>';

const SendEmailSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  html: z.string(),
  text: z.string().optional(),
});

app.post('/send', async (req, res) => {
  const parsed = SendEmailSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: FROM,
      ...parsed.data,
    });
    res.json({ success: true, id: info.messageId });
  } catch (err: unknown) {
    console.error('[email-service] Send error:', err);
    res.status(500).json({ error: 'Email send failed' });
  }
});

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'email-service' }));

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => console.log(`[email-service] Running on port ${PORT}`));
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[email-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

startServer();
