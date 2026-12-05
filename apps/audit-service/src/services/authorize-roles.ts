
import type {
  FastifyReply,
  FastifyRequest,
  preHandlerHookHandler,
} from 'fastify';

import type { UserRole } from './authenticate.js';

export const authorizeRoles = (
  ...allowedRoles: UserRole[]
): preHandlerHookHandler => {
  return async (
    request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    const userRole = request.user.role;

    if (!allowedRoles.includes(userRole)) {
      return reply.code(403).send({
        message: 'You do not have permission to access this resource.',
      });
    }
  };
};
