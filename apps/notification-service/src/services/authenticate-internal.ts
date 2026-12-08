
import type {
  FastifyReply,
  FastifyRequest,
  preHandlerHookHandler,
} from 'fastify';

import { timingSafeEqual } from 'node:crypto';

export const authenticateInternal: preHandlerHookHandler = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const configuredKey = process.env.INTERNAL_SERVICE_API_KEY;
  const providedKey = request.headers['x-internal-api-key'];

  if (!configuredKey) {
    return reply.code(503).send({
      message: 'Internal service authentication is not configured.',
    });
  }

  if (
    typeof providedKey !== 'string' ||
    Buffer.byteLength(providedKey) !== Buffer.byteLength(configuredKey) ||
    !timingSafeEqual(
      Buffer.from(providedKey),
      Buffer.from(configuredKey),
    )
  ) {
    return reply.code(401).send({
      message: 'Internal service authentication failed.',
    });
  }
};
