
import type { FastifyPluginAsync } from 'fastify';
import { timingSafeEqual } from 'node:crypto';
import { findUserById, findActiveResponders, findActiveDispatchers, } from '../repositories/user.repository.js';

export const internalRoutes: FastifyPluginAsync = async (app) => {
  //assignment-eligibility route
  app.get<{ Params: { userId: string } }>
  (
    '/users/:userId/assignment-eligibility',
    async (request, reply) => {
      const configuredKey = process.env.IDENTITY_SERVICE_API_KEY;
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

      const { userId } = request.params;

      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      if (!uuidRegex.test(userId)) {
        return reply.code(400).send({
          message: 'Invalid user ID.',
        });
      }

      try {
        const user = await findUserById(userId);

        if (!user) {
          return reply.code(404).send({
            message: 'User not found.',
          });
        }

        return reply.code(200).send({
          user: {
            id: user.id,
            role: user.role,
            isActive: user.is_active,
            isEligible:
              user.role === 'RESPONDER' && user.is_active,
          },
        });
      } catch (error) {
        request.log.error(error, 'Failed to validate responder');

        return reply.code(500).send({
          message: 'Unable to validate responder.',
        });
      }
    },
  );

  //This endpoint exposes only the necessary user details and uses the existing internal API-key protection
  app.get<{ Params: { userId: string } }>('/users/:userId',
  async (request, reply) => {
    const configuredKey = process.env.IDENTITY_SERVICE_API_KEY;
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

    const { userId } = request.params;

    try {
      const user = await findUserById(userId);

      if (!user) {
        return reply.code(404).send({
          message: 'User not found.',
        });
      }

      return reply.code(200).send({
        user: {
          id: user.id,
          full_name: user.full_name,
          role: user.role,
        },
      });
    } catch (error) {
      request.log.error(error, 'Failed to retrieve user details');

      return reply.code(500).send({
        message: 'Unable to retrieve user details.',
      });
    }
  },
  );

  //This routes reuses the existing internal API-key protection and returns only the active responder list.
  app.get
  (
  '/responders',
    async (request, reply) => {
      const configuredKey = process.env.IDENTITY_SERVICE_API_KEY;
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

      try {
        const responders = await findActiveResponders();

        return reply.code(200).send({
          count: responders.length,
          responders,
        });
      } catch (error) {
        request.log.error(error, 'Failed to retrieve active responders');

        return reply.code(500).send({
          message: 'Unable to retrieve active responders.',
        });
      }
    },
  );

  // Returns active dispatchers for internal service notifications.
  app.get('/dispatchers', async (request, reply) => {
    const configuredKey = process.env.IDENTITY_SERVICE_API_KEY;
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

    try {
      const dispatchers = await findActiveDispatchers();

      return reply.code(200).send({
        count: dispatchers.length,
        dispatchers,
      });
    } catch (error) {
      request.log.error(error, 'Failed to retrieve active dispatchers');

      return reply.code(500).send({
        message: 'Unable to retrieve active dispatchers.',
      });
    }
  });
};
