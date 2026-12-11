
import amqp, {
  type Channel,
  type ChannelModel,
} from 'amqplib';

let connection: ChannelModel | null = null;
let channel: Channel | null = null;
let connectionPromise: Promise<Channel> | null = null;

const RABBITMQ_URL =
  process.env.RABBITMQ_URL ?? 'amqp://localhost:5672';

/**
 * Creates or reuses the RabbitMQ connection and channel.
 */
export async function connectRabbitMQ(): Promise<Channel> {
  if (channel) {
    return channel;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      connection = await amqp.connect(RABBITMQ_URL);

      connection.on('error', (error) => {
        console.error('[RabbitMQ] Connection error:', error.message);
      });

      connection.on('close', () => {
        console.warn('[RabbitMQ] Connection closed');

        connection = null;
        channel = null;
        connectionPromise = null;
      });

      channel = await connection.createChannel();

      channel.on('error', (error) => {
        console.error('[RabbitMQ] Channel error:', error.message);
      });

      channel.on('close', () => {
        console.warn('[RabbitMQ] Channel closed');

        channel = null;
        connectionPromise = null;
      });

      console.log('[RabbitMQ] Connected successfully');

      return channel;
    } catch (error) {
      connection = null;
      channel = null;
      connectionPromise = null;

      throw error;
    }
  })();

  return connectionPromise;
}

/**
 * Gracefully closes the RabbitMQ channel and connection.
 */
export async function closeRabbitMQ(): Promise<void> {
  const currentChannel = channel;
  const currentConnection = connection;

  channel = null;
  connection = null;
  connectionPromise = null;

  if (currentChannel) {
    await currentChannel.close().catch(() => undefined);
  }

  if (currentConnection) {
    await currentConnection.close().catch(() => undefined);
  }

  console.log('[RabbitMQ] Connection shutdown completed');
}
