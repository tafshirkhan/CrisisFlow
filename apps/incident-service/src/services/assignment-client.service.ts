//eads the Assignment Service URL.
//Reads the shared internal API key.
//ends the incident ID and responder ID.
//Receives the assignment ownership result.
//Returns true only when an active assignment belongs to that responder.

const assignmentServiceUrl = process.env.ASSIGNMENT_SERVICE_URL;
const internalApiKey = process.env.INTERNAL_SERVICE_API_KEY;

export const verifyActiveAssignment = async (
  incidentId: string,
  responderId: string,
): Promise<boolean> => {
  if (!assignmentServiceUrl || !internalApiKey) {
    throw new Error(
      'Assignment Service configuration is missing.',
    );
  }

  const query = new URLSearchParams({
    incidentId,
    responderId,
  });

  const response = await fetch(
    `${assignmentServiceUrl}/api/v1/assignments/internal/verify-active-assignment?${query}`,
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
      `Assignment Service verification failed with status ${response.status}.`,
    );
  }

  const result = await response.json() as {
    isAssigned: boolean;
  };

  return result.isAssigned;
};


/**
 Completes the responder's active assignment after incident resolution.
*/
export const completeActiveAssignment = async (
  incidentId: string,
  responderId: string,
): Promise<void> => {
  if (!assignmentServiceUrl || !internalApiKey) {
    throw new Error(
      'Assignment Service configuration is missing.',
    );
  }

  const response = await fetch(
    `${assignmentServiceUrl}/api/v1/assignments/internal/complete-active-assignment`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-api-key': internalApiKey,
      },
      body: JSON.stringify({
        incidentId,
        responderId,
      }),
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Assignment completion failed with status ${response.status}.`,
    );
  }
};

