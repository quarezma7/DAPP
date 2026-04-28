import { createRequire } from 'module';
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Baileys = require('@whiskeysockets/baileys');
const makeWASocket = Baileys.default ?? Baileys;
const { DisconnectReason, fetchLatestBaileysVersion, useMultiFileAuthState } = Baileys;
import type { WASocket } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import qrcode from 'qrcode';
import path from 'path';

// Shared socket reference + state
let sock: WASocket | null = null;
let qrBase64: string | null = null;
let connectionStatus: 'disconnected' | 'connecting' | 'connected' = 'disconnected';

export interface MessageLog {
  to: string;
  template: string;
  status: 'sent' | 'failed';
  timestamp: Date;
  message: string;
}

const messageLogs: MessageLog[] = [];

export function getConnectionState(): {
  status: typeof connectionStatus;
  qr: string | null;
} {
  return { status: connectionStatus, qr: qrBase64 };
}

export function getMessageLogs(): MessageLog[] {
  return messageLogs.slice(-50);
}

export async function sendWhatsAppMessage(phone: string, message: string): Promise<void> {
  if (!sock || connectionStatus !== 'connected') {
    throw new Error('WhatsApp is not connected');
  }

  // Normalize Tunisian number to WhatsApp JID format
  const jid = phone.startsWith('216') ? `${phone}@s.whatsapp.net` : `216${phone}@s.whatsapp.net`;

  await sock.sendMessage(jid, { text: message });

  messageLogs.push({ to: phone, template: 'custom', status: 'sent', timestamp: new Date(), message });
  if (messageLogs.length > 200) messageLogs.shift();
}

export async function sendWhatsAppTemplate(
  phone: string,
  template: string,
  message: string
): Promise<void> {
  await sendWhatsAppMessage(phone, message);
  // Update last log entry with template name
  const last = messageLogs[messageLogs.length - 1];
  if (last) last.template = template;
}

export async function initBaileys(): Promise<void> {
  const sessionPath = process.env['WHATSAPP_SESSION_PATH'] ?? './auth_info_baileys';
  const absPath = path.resolve(sessionPath);

  const { state, saveCreds } = await useMultiFileAuthState(absPath);
  const { version } = await fetchLatestBaileysVersion();

  connectionStatus = 'connecting';

  sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: true,
    logger: {
      level: 'silent',
      trace: () => {},
      debug: () => {},
      info: () => {},
      warn: (msg: unknown) => console.warn('[baileys]', msg),
      error: (msg: unknown) => console.error('[baileys]', msg),
      fatal: (msg: unknown) => console.error('[baileys FATAL]', msg),
      child: () => ({
        trace: () => {},
        debug: () => {},
        info: () => {},
        warn: () => {},
        error: () => {},
        fatal: () => {},
        child: () => ({} as ReturnType<typeof sock!.logger.child>),
        level: 'silent',
      }),
    },
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      qrBase64 = await qrcode.toDataURL(qr);
      connectionStatus = 'connecting';
      console.log('[baileys] QR code generated — scan with WhatsApp');
    }

    if (connection === 'open') {
      qrBase64 = null;
      connectionStatus = 'connected';
      console.log('[baileys] WhatsApp connected ✅');
    }

    if (connection === 'close') {
      connectionStatus = 'disconnected';
      const reason = (lastDisconnect?.error as Boom)?.output?.statusCode;
      const shouldReconnect = reason !== DisconnectReason.loggedOut;

      console.log(`[baileys] Connection closed (reason: ${reason}), reconnect: ${shouldReconnect}`);

      if (shouldReconnect) {
        setTimeout(() => {
          void initBaileys();
        }, 3000);
      }
    }
  });

  sock.ev.on('creds.update', saveCreds);
}

export function disconnectBaileys(): void {
  sock?.end(undefined);
  sock = null;
  connectionStatus = 'disconnected';
  qrBase64 = null;
}
