import type {
  ActiveAssignment,
} from '../types/active-assignment.types.js';

const assignmentServiceUrl = process.env.ASSIGNMENT_SERVICE_URL;
const internalApiKey = process.env.INTERNAL_SERVICE_API_KEY;

export const getActiveAssignmentByIncident = async (
  incidentId: string,
): Promise<ActiveAssignment | null> => {
  if (!assignmentServiceUrl || !internalApiKey) {
    throw new Error('Assignment Service configuration is missing.');
  }

  const query = new URLSearchParams({ incidentId });

  const response = await fetch(
    `${assignmentServiceUrl}/api/v1/assignments/internal/active-assignment?${query}`,
    {
      method: 'GET',
      headers: {
        'x-internal-api-key': internalApiKey,
      },
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Assignment Service lookup failed with status ${response.status}.`,
    );
  }

  const result = await response.json() as {
    incidentId: string;
    assignment: ActiveAssignment | null;
  };

  return result.assignment;
};