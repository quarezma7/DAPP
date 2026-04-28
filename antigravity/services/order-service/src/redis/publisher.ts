import Redis from 'ioredis';

/**
 * Upstash Redis Pub/Sub Publisher
 */

let redisClient: Redis | null = null;

function getRedisClient(): Redis {
  if (!redisClient) {
    const url = process.env['UPSTASH_REDIS_URL'];
    if (!url) {
      console.warn('[redis] UPSTASH_REDIS_URL not set — events will not be published');
      // Create a dummy client that won't connect if no URL is provided
      redisClient = new Redis({ lazyConnect: true });
    } else {
      redisClient = new Redis(url);
      redisClient.on('error', (err) => console.error('[redis] Publisher error:', err));
    }
  }
  return redisClient;
}

export async function publishEvent(
  topic: string,
  payload: Record<string, unknown>
): Promise<void> {
  const url = process.env['UPSTASH_REDIS_URL'];
  if (!url) return;

  const client = getRedisClient();
  const event = JSON.stringify({ ...payload, timestamp: new Date().toISOString() });

  try {
    await client.publish(topic, event);
    console.log(`[redis] Published event to ${topic}`);
  } catch (err) {
    console.error(`[redis] Failed to publish to ${topic}:`, err);
  }
}
