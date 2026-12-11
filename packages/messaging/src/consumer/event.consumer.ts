
import type { ConsumeMessage } from 'amqplib';

import { connectRabbitMQ } from '../config/rabbitmq.connection.js';
import { EVENT_EXCHANGE } from '../publisher/event.publisher.js';
import type { EventEnvelope } from '../contracts/event.types.js';

export type EventHandler<T = unknown> = (
  event: EventEnvelope<T>,
) => Promise<void>;

export interface ConsumerOptions<T = unknown> {
  queue: string;
  routingKeys: string[];
  handler: EventHandler<T>;
  prefetch?: number;
}

export async function consumeEvents<T = unknown>(
  options: ConsumerOptions<T>,
): Promise<void> {
  const channel = await connectRabbitMQ();

  await channel.assertExchange(EVENT_EXCHANGE, 'topic', {
    durable: true,
  });

  await channel.assertQueue(options.queue, {
    durable: true,
  });

  for (const routingKey of options.routingKeys) {
    await channel.bindQueue(
      options.queue,
      EVENT_EXCHANGE,
      routingKey,
    );
  }

  await channel.prefetch(options.prefetch ?? 10);

  await channel.consume(
    options.queue,
    async (message: ConsumeMessage | null) => {
      if (!message) {
        return;
      }

      try {
        const event = JSON.parse(
          message.content.toString(),
        ) as EventEnvelope<T>;

        await options.handler(event);

        channel.ack(message);

        console.log(
          `[RabbitMQ] Event consumed: ${event.eventType}`,
        );
      } catch (error) {
        console.error('[RabbitMQ] Event processing failed:', error);

        // Do not repeatedly requeue a failing message.
        // Dead-letter handling will be configured separately.
        channel.nack(message, false, false);
      }
    },
    {
      noAck: false,
    },
  );

  console.log(
    `[RabbitMQ] Consumer started: ${options.queue}`,
  );
}
