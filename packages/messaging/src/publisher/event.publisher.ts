
import { randomUUID } from 'node:crypto';

import { connectRabbitMQ } from '../config/rabbitmq.connection.js';
import type { EventEnvelope } from '../contracts/event.types.js';

export const EVENT_EXCHANGE = 'crisisflow.events';

export async function publishEvent<T>(
  eventType: string,
  producer: string,
  data: T,
): Promise<void> {
  const channel = await connectRabbitMQ();

  await channel.assertExchange(EVENT_EXCHANGE, 'topic', {
    durable: true,
  });

  const event: EventEnvelope<T> = {
    eventId: randomUUID(),
    eventType,
    eventVersion: 1,
    occurredAt: new Date().toISOString(),
    producer,
    data,
  };

  const message = Buffer.from(JSON.stringify(event));

  const published = channel.publish(
    EVENT_EXCHANGE,
    eventType,
    message,
    {
      persistent: true,
      contentType: 'application/json',
      messageId: event.eventId,
      timestamp: Date.now(),
    },
  );

  if (!published) {
    console.warn(`[RabbitMQ] Publisher buffer is full: ${eventType}`);
  }

  console.log(`[RabbitMQ] Event published: ${eventType}`);
}
