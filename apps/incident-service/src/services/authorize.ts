
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { UserRole } from './authenticate.js';

export function authorize(...allowedRoles: UserRole[]) {
  return async function (
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({
        message: 'Authentication required or access token is invalid.',
      });
    }

    if (!allowedRoles.includes(request.user.role)) {
      return reply.code(403).send({
        message: 'You do not have permission to access this resource.',
      });
    }
  };
}
