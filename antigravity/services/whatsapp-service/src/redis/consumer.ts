import Redis from 'ioredis';
import { TEMPLATES, type TemplateVariables } from '../templates/messages.js';
import { sendWhatsAppTemplate } from '../baileys/connection.js';

const STOREFRONT_URL = process.env['NEXT_PUBLIC_STOREFRONT_URL'] ?? 'https://antigravity.tn';
const CONTACT_LINK = `${STOREFRONT_URL}/contact`;

interface OrderEvent {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total?: number;
  carrier?: string;
  trackingNumber?: string;
}

const TOPIC_HANDLERS: Record<string, (event: OrderEvent) => Promise<void>> = {
  'order.confirmed': async (event) => {
    const vars: TemplateVariables = {
      name: event.customerName,
      orderId: event.orderNumber,
      total: event.total?.toFixed(3) ?? '0.000',
    };
    await sendWhatsAppTemplate(
      event.customerPhone,
      'ORDER_CONFIRMED',
      TEMPLATES.ORDER_CONFIRMED(vars)
    );
  },

  'order.out_for_delivery': async (event) => {
    const vars: TemplateVariables = {
      name: event.customerName,
      orderId: event.orderNumber,
      carrier: event.carrier ?? 'N/A',
      trackingNumber: event.trackingNumber ?? 'N/A',
    };
    await sendWhatsAppTemplate(
      event.customerPhone,
      'ORDER_OUT_FOR_DELIVERY',
      TEMPLATES.ORDER_OUT_FOR_DELIVERY(vars)
    );
  },

  'order.delivered': async (event) => {
    const vars: TemplateVariables = {
      name: event.customerName,
      orderId: event.orderNumber,
      reviewLink: `${STOREFRONT_URL}/products?review=${event.orderId}`,
    };
    await sendWhatsAppTemplate(
      event.customerPhone,
      'ORDER_DELIVERED',
      TEMPLATES.ORDER_DELIVERED(vars)
    );
  },

  'order.failed': async (event) => {
    const vars: TemplateVariables = {
      name: event.customerName,
      orderId: event.orderNumber,
      reason: 'غياب العميل / Client absent',
    };
    await sendWhatsAppTemplate(
      event.customerPhone,
      'ORDER_FAILED',
      TEMPLATES.ORDER_FAILED(vars)
    );
  },

  'order.cancelled': async (event) => {
    const vars: TemplateVariables = {
      name: event.customerName,
      orderId: event.orderNumber,
      contactLink: CONTACT_LINK,
    };
    await sendWhatsAppTemplate(
      event.customerPhone,
      'ORDER_CANCELLED',
      TEMPLATES.ORDER_CANCELLED(vars)
    );
  },
};

export async function startRedisConsumer(): Promise<void> {
  const url = process.env['UPSTASH_REDIS_URL'];
  if (!url) {
    console.warn('[redis] UPSTASH_REDIS_URL not set — WhatsApp consumer disabled');
    return;
  }

  const subscriber = new Redis(url, {
    enableReadyCheck: false,
    maxRetriesPerRequest: null,
  });

  subscriber.on('error', (err) => {
    console.error('[redis] Subscriber error:', err);
  });

  const topics = Object.keys(TOPIC_HANDLERS);

  subscriber.on('connect', () => {
    console.log('[redis] WhatsApp consumer connected. Subscribing to topics...');
    subscriber.subscribe(...topics, (err, count) => {
      if (err) console.error('[redis] Subscribe error:', err);
      else console.log(`[redis] Subscribed to ${count} topics.`);
    });
  });

  subscriber.on('message', async (channel, message) => {
    const handler = TOPIC_HANDLERS[channel];
    if (!handler) return;

    try {
      const event = JSON.parse(message) as OrderEvent;
      await handler(event);
      console.log(`[redis] Processed ${channel} for order ${event.orderNumber}`);
    } catch (err) {
      console.error(`[redis] Failed to process ${channel}:`, err);
    }
  });
}
