
import type { FastifyPluginAsync } from 'fastify';
import { authorize } from '../services/authorize.js';
import {
  findResponderAvailability,
  updateResponderAvailability,
} from '../repositories/user.repository.js';

export const responderRoutes: FastifyPluginAsync = async (app) => {
  // Get the authenticated responder's availability.
  app.get(
    '/availability',
    {
      preHandler: [authorize('RESPONDER')],
    },
    async (request, reply) => {
      try {
        const availability = await findResponderAvailability(
          request.user.sub,
        );

        if (availability === undefined) {
          return reply.code(404).send({
            message: 'Responder profile not found.',
          });
        }

        return reply.code(200).send({
          availability,
        });
      } catch (error) {
        request.log.error(error, 'Failed to retrieve responder availability');

        return reply.code(500).send({
          message: 'Failed to retrieve responder availability.',
        });
      }
    },
  );

  // Update the authenticated responder's own availability.
  app.patch<{
    Body: { isAvailable: boolean };
  }>(
    '/availability',
    {
      preHandler: [authorize('RESPONDER')],
    },
    async (request, reply) => {
      const { isAvailable } = request.body ?? {};

      if (typeof isAvailable !== 'boolean') {
        return reply.code(400).send({
          message: 'isAvailable must be a boolean.',
        });
      }

      try {
        const availability = await updateResponderAvailability(
          request.user.sub,
          isAvailable,
        );

        if (availability === undefined) {
          return reply.code(404).send({
            message: 'Responder profile not found.',
          });
        }

        return reply.code(200).send({
          message: 'Availability updated successfully.',
          availability,
        });
      } catch (error) {
        request.log.error(error, 'Failed to update responder availability');

        return reply.code(500).send({
          message: 'Failed to update responder availability.',
        });
      }
    },
  );
};
