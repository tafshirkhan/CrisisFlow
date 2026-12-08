
import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendAuditEvent } from '../services/audit-client.service.js';

import {
  createIncident,
  listIncidents,
  getIncidentById,
  getIncidentByReferenceNumber,
  updateIncidentStatus,
  IncidentNotFoundError,
  InvalidStatusTransitionError,
  IncidentStatusConflictError,
  getIncidentStatusHistory,
  getIncidentByIdForReporter,
  getDashboardStats
} from '../services/incident.service.js';

import type {
  CreateIncidentBody,
  ListIncidentsQuery,
  UpdateIncidentStatusBody,
} from '../types/incident.types.js';
import { verifyActiveAssignment, completeActiveAssignment, } from '../services/assignment-client.service.js';

import { getActiveDispatchers } from '../services/dispatcher-client.service.js';
import { sendNotification } from '../services/notification-client.service.js';
import {
  getActiveAssignmentByIncident,
} from '../services/active-assignment-client.service.js';

//POST
export const createIncidentHandler = async (
  request: FastifyRequest<{ Body: CreateIncidentBody }>,
  reply: FastifyReply,
) => {
  try {
    const incident = await createIncident({
      ...request.body,
      reporterId: request.user.sub,
      reportedBy: undefined,
    });

  // Notify all active dispatchers about the new incident.
  try {
    const dispatchers = await getActiveDispatchers();

    //    //Promise.allSettled()?
    // If there are two dispatchers and one notification fails:
    // - The other dispatcher can still receive their notification.
    // - Incident creation remains successful.
    // - Notification failures are logged.
    // - The citizen still receives the normal incident creation response.
    const notificationResults = await Promise.allSettled(
      dispatchers.map((dispatcher) =>
        sendNotification({
          recipientUserId: dispatcher.id,
          notificationType: 'NEW_INCIDENT',
          title: 'New Incident Reported',
          message: `A new incident (${incident.reference_number}) has been reported and requires review.`,
          relatedIncidentId: incident.id,
          metadata: {
            referenceNumber: incident.reference_number,
            priority: incident.priority,
            status: incident.status,
          },
        }),
      ),
    );

    const failedNotifications = notificationResults.filter(
      (result) => result.status === 'rejected',
    ).length;

    if (failedNotifications > 0) {
      request.log.warn(
        { failedNotifications },
        'Some dispatcher notifications could not be delivered.',
      );
    }
  } catch (error) {
    request.log.error(
      error,
      'Failed to send new incident notifications.',
    );
  }

    //FOR AUDIT LOG
    await sendAuditEvent({
      actorId: request.user.sub,
      actorRole: request.user.role,
      action: 'INCIDENT_CREATED',
      entityType: 'INCIDENT',
      entityId: incident.id,
      description: `Incident ${incident.reference_number} created`,
      newValues: {
        referenceNumber: incident.reference_number,
        status: incident.status,
        priority: incident.priority,
      },
      userAgent: request.headers['user-agent'],
    });

    return reply.code(201).send({
      message: 'Incident created successfully',
      incident,
    });
  } catch (error) {
    request.log.error(error, 'Failed to create incident');

    return reply.code(500).send({
      message: 'Unable to create incident',
    });
  }
};

//GETALL
export const listIncidentsHandler = async (
  request: FastifyRequest<{ Querystring: ListIncidentsQuery }>,
  reply: FastifyReply,
) => {
  try {
    const reporterId =
      request.user.role === 'CITIZEN'
        ? request.user.sub
        : undefined;

    const result = await listIncidents({
      ...request.query,
      reporterId,
    });

    return reply.code(200).send(result);
  } catch (error) {
    request.log.error(error, 'Failed to retrieve incidents');

    return reply.code(500).send({
      message: 'Unable to retrieve incidents',
    });
  }
};


//GETBYID
export const getIncidentByIdHandler = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const reporterId =
      request.user.role === 'CITIZEN'
        ? request.user.sub
        : undefined;

    const incident = await getIncidentById(
      request.params.id,
      reporterId,
    );

    if (!incident) {
      return reply.code(404).send({
        message: 'Incident not found',
      });
    }

    return reply.code(200).send({
      data: incident,
    });
  } catch (error) {
    request.log.error(error, 'Failed to retrieve incident');

    return reply.code(500).send({
      message: 'Unable to retrieve incident',
    });
  }
};


//Inicdent by reference number
export const getIncidentByReferenceNumberHandler = async (
  request: FastifyRequest<{
    Params: { referenceNumber: string };
  }>,
  reply: FastifyReply,
) => {
  try {
    const reporterId =
      request.user.role === 'CITIZEN'
        ? request.user.sub
        : undefined;

    const incident = await getIncidentByReferenceNumber(
      request.params.referenceNumber,
      reporterId,
    );

    if (!incident) {
      return reply.code(404).send({
        message: 'Incident not found',
      });
    }

    return reply.code(200).send({ data: incident });
  } catch (error) {
    // request.log.error(
    //   error,
    //   'Failed to retrieve incident by reference number',
    // );
    console.error('[GET INCIDENT BY REFERENCE ERROR]', error);

    return reply.code(500).send({
      message: 'Unable to retrieve incident',
    });
  }
};


// PATCH: Update incident status
export const updateIncidentStatusHandler = async (
  request: FastifyRequest<{
    Params: { id: string };
    Body: UpdateIncidentStatusBody;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { role, sub: userId } = request.user;
    const requestedStatus = request.body.status;

    // Responders can only resolve incidents assigned to them.
    if (role === 'RESPONDER') {
      if (requestedStatus !== 'RESOLVED') {
        return reply.code(403).send({
          message: 'Responders can only mark assigned incidents as resolved.',
        });
      }

      const isAssigned = await verifyActiveAssignment(
        request.params.id,
        userId,
      );

      if (!isAssigned) {
        return reply.code(403).send({
          message: 'You do not have an active assignment for this incident.',
        });
      }
    } else if (role !== 'DISPATCHER' && role !== 'ADMIN') {
      return reply.code(403).send({
        message: 'You do not have permission to update incident status.',
      });
    }

    const currentStatus = (
      await getIncidentById(request.params.id)
    )?.status;

    const incident = await updateIncidentStatus(
      request.params.id,
      requestedStatus,
    );

    // Send status update notifications only when the status actually changes.
    if (currentStatus !== incident.status) {
      try {
        const notificationRecipients = new Set<string>();

        // Notify the citizen who reported the incident.
        if (incident.reporter_id) {
          notificationRecipients.add(incident.reporter_id);
        }

        // Notify the assigned responder, if an active assignment exists.
        const activeAssignment = await getActiveAssignmentByIncident(
          incident.id,
        );

        if (activeAssignment) {
          notificationRecipients.add(activeAssignment.responder_id);
        }

        const notificationResults = await Promise.allSettled(
          Array.from(notificationRecipients).map((recipientUserId) =>
            sendNotification({
              recipientUserId,
              notificationType: 'STATUS_UPDATED',
              title: 'Incident Status Updated',
              message: `Incident ${incident.reference_number} status changed from ${currentStatus} to ${incident.status}.`,
              relatedIncidentId: incident.id,
              relatedAssignmentId: activeAssignment?.id ?? null,
              metadata: {
                referenceNumber: incident.reference_number,
                previousStatus: currentStatus,
                newStatus: incident.status,
              },
            }),
          ),
        );

        const failedNotifications = notificationResults.filter(
          (result) => result.status === 'rejected',
        ).length;

        if (failedNotifications > 0) {
          request.log.warn(
            { failedNotifications },
            'Some incident status notifications could not be delivered.',
          );
        }
      } catch (error) {
        request.log.error(
          error,
          'Failed to send incident status notifications.',
        );
      }
    }





    // Complete the responder's assignment after successful incident resolution.
    if (role === 'RESPONDER' && requestedStatus === 'RESOLVED') {
      await completeActiveAssignment(
        incident.id,
        userId,
      );
    }

    // Audit log
    await sendAuditEvent({
      actorId: userId,
      actorRole: role,
      action: 'INCIDENT_STATUS_UPDATED',
      entityType: 'INCIDENT',
      entityId: incident.id,
      description: `Incident status changed from ${currentStatus} to ${incident.status}`,
      oldValues: {
        status: currentStatus,
      },
      newValues: {
        status: incident.status,
      },
      userAgent: request.headers['user-agent'],
    });

    return reply.code(200).send({
      message: 'Incident status updated successfully',
      data: incident,
    });
  } catch (error) {
    if (error instanceof IncidentNotFoundError) {
      return reply.code(404).send({
        message: 'Incident not found',
      });
    }

    if (error instanceof InvalidStatusTransitionError) {
      return reply.code(422).send({
        message: error.message,
        currentStatus: error.currentStatus,
        requestedStatus: error.requestedStatus,
      });
    }

    if (error instanceof IncidentStatusConflictError) {
      return reply.code(409).send({
        message: error.message,
      });
    }

    request.log.error(error, 'Failed to update incident status');

    return reply.code(500).send({
      message: 'Unable to update incident status',
    });
  }
};


//POST: Cancle an incident
export const cancelIncidentHandler = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    if (
      request.user.role !== 'CITIZEN' &&
      request.user.role !== 'DISPATCHER' &&
      request.user.role !== 'ADMIN'
    ) {
      return reply.code(403).send({
        message: 'You do not have permission to cancel incidents.',
      });
    }
    if (request.user.role === 'CITIZEN') {
      const ownedIncident = await getIncidentByIdForReporter(
        request.params.id,
        request.user.sub,
      );

      if (!ownedIncident) {
        return reply.code(404).send({
          message: 'Incident not found',
        });
      }

      if (
        ownedIncident.status === 'CANCELLED' ||
        ownedIncident.status === 'RESOLVED'
      ) {
        return reply.code(422).send({
          message: 'This incident can no longer be cancelled.',
        });
      }
    }

    const currentStatus = (
      await getIncidentById(request.params.id)
    )?.status;

    const incident = await updateIncidentStatus(
      request.params.id,
      'CANCELLED',
    );

    // FOR AUDIT LOG
    if (currentStatus !== 'CANCELLED') {
      await sendAuditEvent({
        actorId: request.user.sub,
        actorRole: request.user.role,
        action: 'INCIDENT_CANCELLED',
        entityType: 'INCIDENT',
        entityId: incident.id,
        description: `Incident cancelled by ${request.user.role}. Status changed from ${currentStatus} to CANCELLED`,
        oldValues: {
          status: currentStatus,
        },
        newValues: {
          status: 'CANCELLED',
        },
        userAgent: request.headers['user-agent'],
      });
    }

    return reply.code(200).send({
      message: 'Incident cancelled successfully',
      data: incident,
    });
  } catch (error) {
    if (error instanceof IncidentNotFoundError) {
      return reply.code(404).send({
        message: 'Incident not found',
      });
    }

    if (error instanceof InvalidStatusTransitionError) {
      return reply.code(422).send({
        message: error.message,
        currentStatus: error.currentStatus,
        requestedStatus: error.requestedStatus,
      });
    }

    if (error instanceof IncidentStatusConflictError) {
      return reply.code(409).send({
        message: error.message,
      });
    }

    request.log.error(error, 'Failed to cancel incident');

    return reply.code(500).send({
      message: 'Unable to cancel incident',
    });
  }
};


export const getIncidentStatusHistoryHandler = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const reporterId =
      request.user.role === 'CITIZEN'
        ? request.user.sub
        : undefined;

    const incident = await getIncidentById(
      request.params.id,
      reporterId,
    );

    if (!incident) {
      return reply.code(404).send({
        message: 'Incident not found',
      });
    }

    const history = await getIncidentStatusHistory(
      request.params.id,
    );

    return reply.code(200).send({
      count: history.length,
      history,
    });
  } catch (error) {
    request.log.error(
      error,
      'Failed to retrieve incident status history',
    );

    return reply.code(500).send({
      message: 'Unable to retrieve incident status history',
    });
  }
};


export const getDashboardStatsHandler = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const stats = await getDashboardStats();

    return reply.code(200).send({
      message: 'Dashboard statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    request.log.error(error, 'Failed to retrieve dashboard statistics');

    return reply.code(500).send({
      message: 'Unable to retrieve dashboard statistics',
    });
  }
};


