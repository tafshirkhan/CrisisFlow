import type { FastifyInstance } from 'fastify';

import {
  createAuditLogHandler,
  getEntityAuditHistoryHandler,
  getAllAuditLogsHandler,
} from '../controllers/audit.controller.js';

import { authenticate } from '../services/authenticate.js';
import { authorizeRoles } from '../services/authorize-roles.js';

interface EntityParams {
  entityType: string;
  entityId: string;
}

export default async function auditRoutes(
  fastify: FastifyInstance,
) {
  // Internal service audit creation
  fastify.post('/', createAuditLogHandler);

  // Protected audit history
  fastify.get<{ Params: EntityParams }>(
    '/:entityType/:entityId',
    {
        preHandler: [
            //authenticate verifies the JWT.
            //authorizeRoles checks the user's role.
            authenticate,
            authorizeRoles('ADMIN', 'DISPATCHER', 'RESPONDER'),
        ],
    },
    getEntityAuditHistoryHandler,
  );

  // Administrator-only: retrieve all system audit logs.
    fastify.get(
    '/',
    {
        preHandler: [
        authenticate,
        authorizeRoles('ADMIN'),
        ],
    },
    getAllAuditLogsHandler,
    );
}