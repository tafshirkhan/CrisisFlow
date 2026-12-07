
import type {
  VerifyAssignmentResponse,
} from '../types/assignment-client.types.js';

export async function verifyResponderAssignment(
  incidentId: string,
  responderId: string,
): Promise<boolean> {
  const assignmentServiceUrl =
    process.env.ASSIGNMENT_SERVICE_URL;

  const internalApiKey =
    process.env.INTERNAL_SERVICE_API_KEY;

  if (!assignmentServiceUrl || !internalApiKey) {
    throw new Error(
      'Assignment Service configuration is missing.',
    );
  }

  const endpoint =
    `${assignmentServiceUrl.replace(/\/+$/, '')}` +
    '/api/v1/assignments/internal/verify-active-assignment';

  const url = new URL(endpoint);

  url.searchParams.set('incidentId', incidentId);
  url.searchParams.set('responderId', responderId);

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-internal-api-key': internalApiKey,
    },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(
      `Assignment Service verification failed (${response.status}).`,
    );
  }

  const result =
    (await response.json()) as VerifyAssignmentResponse;

  return result.isAssigned === true;
}
