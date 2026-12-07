
import type { FastifyReply, FastifyRequest } from 'fastify';

import {
  recordAuditEvent,
  getEntityAuditHistory,
  getAllAuditEvents,
} from '../services/audit.service.js';

import type { CreateAuditLogInput } from '../types/audit.types.js';
import { verifyResponderAssignment } from '../services/assignment-client.service.js';

interface EntityParams {
  entityType: string;
  entityId: string;
}

//receives an audit event and saves it.
export const createAuditLogHandler = async (
  request: FastifyRequest<{ Body: CreateAuditLogInput }>,
  reply: FastifyReply,
) => {
    //verify the secret before calling recordAuditEvent()
    const providedSecret = request.headers['x-audit-service-secret'];
    const expectedSecret = process.env.AUDIT_SERVICE_SECRET;
    if (
        !expectedSecret ||
        providedSecret !== expectedSecret
        ) {
        return reply.code(401).send({
            message: 'Unauthorized audit service request',
        });
    }
  try {
    const auditLog = await recordAuditEvent({
      ...request.body,
      ipAddress: request.ip,
      userAgent: request.body.userAgent ?? request.headers['user-agent'],
    });

    return reply.code(201).send({
      message: 'Audit log created successfully',
      data: auditLog,
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      message: 'Failed to create audit log',
    });
  }
};

//retrieves the history of a specific entity.
export const getEntityAuditHistoryHandler = async (
  request: FastifyRequest<{ Params: EntityParams }>,
  reply: FastifyReply,
) => {
  try {
    const { entityType, entityId } = request.params;

    // Responders can only access history for their own active incidents.
    if (request.user.role === 'RESPONDER') {
      if (entityType.toUpperCase() !== 'INCIDENT') {
        return reply.code(403).send({
          message: 'Responders can only access incident history.',
        });
      }

      const isAssigned = await verifyResponderAssignment(
        entityId,
        request.user.sub,
      );

      if (!isAssigned) {
        return reply.code(403).send({
          message: 'You are not assigned to this incident.',
        });
      }
    }

    const auditLogs = await getEntityAuditHistory(
      entityType,
      entityId,
    );

    return reply.code(200).send({
      data: auditLogs,
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      message: 'Failed to retrieve audit history',
    });
  }
};

// Retrieves all audit events across the system.
export const getAllAuditLogsHandler = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const auditLogs = await getAllAuditEvents();

    return reply.code(200).send({
      data: auditLogs,
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      message: 'Failed to retrieve audit logs',
    });
  }
};
