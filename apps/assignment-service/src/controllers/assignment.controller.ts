import type {
  FastifyReply,
  FastifyRequest,
} from 'fastify';

import { createAssignment, 
         completeAssignment, reassignAssignment, 
         getResponderWorkload, 
         getActiveAssignmentsByResponderId,
        getIncidentsWithActiveAssignments,
        getResponderRecommendations } from '../services/assignment.service.js';
import { createAssignmentSchema } from '../validation-schemas/assignment.schema.js';
import { findAssignmentsByIncidentId, 
        findAssignmentById,
        findActiveAssignmentByIncidentAndResponder, 
        completeActiveAssignmentByIncidentAndResponder,
        } from '../repositories/assignment.repository.js';
import { reassignAssignmentSchema } from '../validation-schemas/reassignment.schema.js';
import { resolutionReportSchema } from '../validation-schemas/resolution-report.schema.js';
import { createResolutionReport, findAllResolutionReports, } from '../repositories/resolution-report.repository.js';
import { findIncidentById } from '../services/incident-client.service.js';
import { findUserDetailsById } from '../services/identity-client.service.js';


export const createAssignmentController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const parsed = createAssignmentSchema.safeParse(request.body);

  if (!parsed.success) {
    return reply.code(400).send({
      message: 'Invalid assignment request.',
      errors: parsed.error.issues,
    });
  }

  try {
    const assignment = await createAssignment(
        {
        ...parsed.data,
        assignedBy: request.user.sub,
        },
          request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '',
    );

    return reply.code(201).send({
      message: 'Responder assigned successfully.',
      assignment,
    });
  } catch (error) {
    //request.log.error(error);
    console.error('Create assignment failed:', error);

    if (error instanceof Error) {
      if (error.message === 'Incident not found.') {
        return reply.code(404).send({ message: error.message });
      }

      if ( error.message === 'Incident must be in DISPATCHING status before assigning a responder.'
      ) {
        return reply.code(422).send({
          message: error.message,
        });
      }

      if (
        error.message ===
        'Selected user is not an eligible responder.'
      ) {
        return reply.code(400).send({ message: error.message });
      }

      if (
        error.message ===
        'Incident already has an active assignment.'
      ) {
        return reply.code(409).send({ message: error.message });
      }
    }

    return reply.code(500).send({
      message: 'Unable to create assignment.',
    });
  }
};

export const getAssignmentsByIncidentIdController = async (
  request: FastifyRequest<{
    Params: {
      incidentId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const { incidentId } = request.params;

  try {
    const assignments = await findAssignmentsByIncidentId(incidentId);

    return reply.code(200).send({
      incidentId,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    console.error('Get assignments by incident failed:', error);

    return reply.code(500).send({
      message: 'Unable to retrieve assignments.',
    });
  }
};

export const getAssignmentByIdController = async (
  request: FastifyRequest<{
    Params: {
      assignmentId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const { assignmentId } = request.params;

  try {
    const assignment = await findAssignmentById(assignmentId);

    if (!assignment) {
      return reply.code(404).send({
        message: 'Assignment not found.',
      });
    }

    return reply.code(200).send({
      assignment,
    });
  } catch (error) {
    console.error('Get assignment by ID failed:', error);

    return reply.code(500).send({
      message: 'Unable to retrieve assignment.',
    });
  }
};

export const completeAssignmentController = async (
  request: FastifyRequest<{
    Params: {
      assignmentId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const { assignmentId } = request.params;

  try {
    const assignment = await completeAssignment(assignmentId);

    return reply.code(200).send({
      message: 'Assignment completed successfully.',
      assignment,
    });
  } catch (error) {
    console.error('Complete assignment failed:', error);

    if (
      error instanceof Error &&
      error.message ===
        'Assignment not found or is not currently active.'
    ) {
      return reply.code(404).send({
        message: error.message,
      });
    }

    return reply.code(500).send({
      message: 'Unable to complete assignment.',
    });
  }
};

export const reassignAssignmentController = async (
  request: FastifyRequest<{
    Params: {
      assignmentId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const { assignmentId } = request.params;

  const parsed = reassignAssignmentSchema.safeParse(request.body);

  if (!parsed.success) {
    return reply.code(400).send({
      message: 'Invalid reassignment request.',
      errors: parsed.error.issues,
    });
  }

  try {
    const assignment = await reassignAssignment({
      assignmentId,
      newResponderId: parsed.data.newResponderId,
      reassignedBy: request.user.sub,
    });

    return reply.code(200).send({
      message: 'Assignment reassigned successfully.',
      assignment,
    });
  } catch (error) {
    console.error('Reassign assignment failed:', error);

    if (error instanceof Error) {
      if (
        error.message ===
        'Assignment not found or is not currently active.'
      ) {
        return reply.code(404).send({
          message: error.message,
        });
      }

      if (
        error.message ===
        'New responder must be different from the current responder.'
      ) {
        return reply.code(400).send({
          message: error.message,
        });
      }

      if (
        error.message ===
        'Selected user is not an eligible responder.'
      ) {
        return reply.code(400).send({
          message: error.message,
        });
      }
    }

    return reply.code(500).send({
      message: 'Unable to reassign assignment.',
    });
  }
};

export const getResponderWorkloadController = async (
  _request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const responders = await getResponderWorkload();

    return reply.code(200).send({
      count: responders.length,
      responders,
    });
  } catch (error) {
    console.error('Get responder workload failed:', error);

    return reply.code(500).send({
      message: 'Unable to retrieve responder workload.',
    });
  }
};

export const getActiveAssignmentsByResponderIdController = async (
  request: FastifyRequest<{
    Params: {
      responderId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const { responderId } = request.params;

  try {
    const accessToken = request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

    const assignments =
      await getActiveAssignmentsByResponderId(
        responderId,
        accessToken,
      );

    return reply.code(200).send({
      responderId,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    console.error(
      'Get responder active assignments failed:',
      error,
    );

    return reply.code(500).send({
      message: 'Unable to retrieve responder assignments.',
    });
  }
};

export const getMyActiveAssignmentsController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const responderId = request.user.sub;

  try {
    const accessToken =
      request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

    const assignments = await getActiveAssignmentsByResponderId(
      responderId,
      accessToken,
    );

    return reply.code(200).send({
      responderId,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    console.error(
      'Get logged-in responder active assignments failed:',
      error,
    );

    return reply.code(500).send({
      message: 'Unable to retrieve your assignments.',
    });
  }
};

export const getIncidentsWithActiveAssignmentsController = async (
  _request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const incidentIds = await getIncidentsWithActiveAssignments();

    return reply.code(200).send({
      count: incidentIds.length,
      incidentIds,
    });
  } catch (error) {
    console.error('Get active assignment incidents failed:', error);

    return reply.code(500).send({
      message: 'Unable to retrieve incidents with active assignments.',
    });
  }
};

export const getResponderRecommendationsController = async (
  request: FastifyRequest<{ Params: { incidentId: string } }>,
  reply: FastifyReply,
) => {
  const { incidentId } = request.params;

  try {
    const accessToken =
      request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

    const responders = await getResponderRecommendations(
      incidentId,
      accessToken,
    );

    return reply.code(200).send({
      incidentId,
      count: responders.length,
      responders,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Incident not found.') {
      return reply.code(404).send({
        message: error.message,
      });
    }

    console.error('Get responder recommendations failed:', error);

    return reply.code(500).send({
      message: 'Unable to retrieve responder recommendations.',
    });
  }
};

// Internal endpoint used by Incident Service to verify assignment ownership.
export const verifyActiveAssignmentController = async (
  request: FastifyRequest<{
    Querystring: {
      incidentId: string;
      responderId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const internalApiKey = process.env.INTERNAL_SERVICE_API_KEY;
  const providedApiKey = request.headers['x-internal-api-key'];

  if (
    !internalApiKey ||
    typeof providedApiKey !== 'string' ||
    providedApiKey !== internalApiKey
  ) {
    return reply.code(401).send({
      message: 'Invalid internal API key.',
    });
  }

  const { incidentId, responderId } = request.query;

  if (!incidentId || !responderId) {
    return reply.code(400).send({
      message: 'Incident ID and responder ID are required.',
    });
  }

  try {
    const assignment =
      await findActiveAssignmentByIncidentAndResponder(
        incidentId,
        responderId,
      );

    return reply.code(200).send({
      isAssigned: Boolean(assignment),
      assignment: assignment ?? null,
    });
  } catch (error) {
    console.error('Verify active assignment failed:', error);

    return reply.code(500).send({
      message: 'Unable to verify assignment ownership.',
    });
  }
};


/**
 Internal endpoint used by Incident Service to complete.a responder's active assignment after incident resolution.
*/
export const completeActiveAssignmentController = async (
  request: FastifyRequest<{
    Body: {
      incidentId: string;
      responderId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const internalApiKey = process.env.INTERNAL_SERVICE_API_KEY;
  const providedApiKey = request.headers['x-internal-api-key'];

  if (
    !internalApiKey ||
    typeof providedApiKey !== 'string' ||
    providedApiKey !== internalApiKey
  ) {
    return reply.code(401).send({
      message: 'Invalid internal API key.',
    });
  }

  const { incidentId, responderId } = request.body;

  if (!incidentId || !responderId) {
    return reply.code(400).send({
      message: 'Incident ID and responder ID are required.',
    });
  }

  try {
    const assignment =
      await completeActiveAssignmentByIncidentAndResponder(
        incidentId,
        responderId,
      );

    if (!assignment) {
      return reply.code(404).send({
        message: 'No active assignment found for this responder and incident.',
      });
    }

    return reply.code(200).send({
      message: 'Assignment completed successfully.',
      assignment,
    });
  } catch (error) {
    console.error('Complete active assignment failed:', error);

    return reply.code(500).send({
      message: 'Unable to complete assignment.',
    });
  }
};



export const submitResolutionReportController = async (
  request: FastifyRequest<{
    Params: { assignmentId: string };
  }>,
  reply: FastifyReply,
) => {
  const { assignmentId } = request.params;
  const responderId = request.user.sub;

  const parsed = resolutionReportSchema.safeParse(request.body);

  if (!parsed.success) {
    return reply.code(400).send({
      message: 'Invalid resolution report.',
      errors: parsed.error.issues,
    });
  }

  try {
    const accessToken =
    request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

    const assignment = await findAssignmentById(assignmentId);

    if (
      !assignment ||
      assignment.responder_id !== responderId ||
      assignment.status !== 'ACTIVE'
    ) {
      return reply.code(403).send({
        message: 'You do not have an active assignment for this incident.',
      });
    }

    const incident = await findIncidentById(
      assignment.incident_id,
      accessToken,
    );

    if (!incident) {
      return reply.code(404).send({
        message: 'Incident not found.',
      });
    }

    if (incident.status !== 'DISPATCHED') {
      return reply.code(409).send({
        message: 'Resolution reports can only be submitted for DISPATCHED incidents.',
        currentStatus: incident.status,
      });
    }



    const report = await createResolutionReport(
      assignmentId,
      responderId,
      parsed.data,
    );

    return reply.code(201).send({
      message: 'Resolution report submitted successfully.',
      report,
    });
  } catch (error) {
    console.error('Submit resolution report failed:', error);

    if (error instanceof Error) {
      if (
        error.message ===
        'Assignment not found, not active, or not assigned to this responder.'
      ) {
        return reply.code(403).send({
          message: error.message,
        });
      }
    }

    // PostgreSQL unique violation: report already exists.
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    ) {
      return reply.code(409).send({
        message: 'A resolution report already exists for this assignment.',
      });
    }

    return reply.code(500).send({
      message: 'Unable to submit resolution report.',
    });
  }
};

export const getResolutionReportsController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const reports = await findAllResolutionReports();

    const accessToken =
      request.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

    const enrichedReports = await Promise.all(
      reports.map(async (report) => {
        const [responder, incident] = await Promise.all([
          findUserDetailsById(report.responder_id),
          findIncidentById(report.incident_id, accessToken),
        ]);

        return {
          ...report,
          responder_name: responder?.full_name ?? 'Unknown Responder',
          incident_reference_number:
            incident?.reference_number ?? 'Unknown Incident',
          incident_type: incident?.type ?? 'Unknown',
          incident_status: incident?.status ?? 'Unknown',
        };
      }),
    );

    return reply.code(200).send({
      count: enrichedReports.length,
      reports: enrichedReports,
    });
  } catch (error) {
    console.error('Get resolution reports failed:', error);

    return reply.code(500).send({
      message: 'Unable to retrieve resolution reports.',
    });
  }
};