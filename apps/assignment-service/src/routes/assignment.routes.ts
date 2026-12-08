import type { FastifyInstance } from 'fastify';

import { createAssignmentController, 
         getAssignmentsByIncidentIdController, 
         getAssignmentByIdController,
         completeAssignmentController,
        reassignAssignmentController,
        getResponderWorkloadController,
        getActiveAssignmentsByResponderIdController,
        getIncidentsWithActiveAssignmentsController,
        getResponderRecommendationsController, 
        getMyActiveAssignmentsController,
        verifyActiveAssignmentController,
        completeActiveAssignmentController,
        submitResolutionReportController,
        getResolutionReportsController,
        getActiveAssignmentByIncidentController,
      } from '../controllers/assignment.controller.js';

import { authenticate } from '../services/authenticate.js';
import { authorize } from '../services/authorize.js';

export const assignmentRoutes = async (
  app: FastifyInstance,
): Promise<void> => {

  //This creates a protected POST / route. Only authenticated users with the DISPATCHER or ADMIN role can create assignments.
  app.post(
    '/',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    createAssignmentController,
  );

  // Retrieve assignments for an incident.
  // Only authenticated DISPATCHER or ADMIN users can access this route.
  app.get<{Params: { incidentId: string; };}>
  (
    '/incident/:incidentId',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    getAssignmentsByIncidentIdController,
  );

  // Retrieve active assignment counts for responders.
  ///api/v1/assignments/responders/workload
  app.get(
    '/responders/workload',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    getResponderWorkloadController,
  );

   // Retrieve weighted responder recommendations for a specific incident.
  // Only authenticated DISPATCHER or ADMIN users can access this route.
 // GET /api/v1/assignments/incidents/:incidentId/recommendations
  app.get<{ Params: { incidentId: string } }>(
    '/incidents/:incidentId/recommendations',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    getResponderRecommendationsController,
  );

  // Retrieve active assignments for a specific responder.
  // Only authenticated DISPATCHER or ADMIN users can access this route.
  app.get<{ Params: { responderId: string } }>(
    '/responders/:responderId/active',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    getActiveAssignmentsByResponderIdController,
  );

  app.get('/responders/me/active',
    {
      preHandler: [
        authenticate,
        authorize('RESPONDER'),
      ],
    }, getMyActiveAssignmentsController, 
  );

  app.get('/resolution-reports', {
    preHandler: [authenticate, authorize('DISPATCHER', 'ADMIN')],
  }, getResolutionReportsController);

  // Submit a resolution report for the responder's own assignment.
  app.post<{ Params: { assignmentId: string } }>(
    '/:assignmentId/resolution',
    {
      preHandler: [
        authenticate,
        authorize('RESPONDER'),
      ],
    },
    submitResolutionReportController,
  );

  

  // Retrieve incident IDs that already have active assignments.
  app.get(
    '/active-incidents',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    getIncidentsWithActiveAssignmentsController,
  );

  app.get<{Params: {assignmentId: string;};}>
  (
    '/:assignmentId',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    getAssignmentByIdController,
  );

  // Complete an active assignment.
  ///api/v1/assignments/:assignmentId/complete
  app.patch<{Params: { assignmentId: string;};}>
  (
    '/:assignmentId/complete',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    completeAssignmentController,
  );

  // Reassign an active assignment to another eligible responder.
  ///api/v1/assignments/:assignmentId/reassign
  app.patch<{Params: {assignmentId: string;};}>
  (
    '/:assignmentId/reassign',
    {
      preHandler: [
        authenticate,
        authorize('DISPATCHER', 'ADMIN'),
      ],
    },
    reassignAssignmentController,
  );

  // Internal endpoint for Incident Service to verify responder assignment ownership.
  app.get(
    '/internal/verify-active-assignment',
    verifyActiveAssignmentController,
  );

  // Internal endpoint for Incident Service to complete a responder's assignment.
  app.post(
    '/internal/complete-active-assignment',
    completeActiveAssignmentController,
  );

  // Internal endpoint for Incident Service to retrieve an incident's active assignment.
  app.get(
    '/internal/active-assignment',
    getActiveAssignmentByIncidentController,
  );

};