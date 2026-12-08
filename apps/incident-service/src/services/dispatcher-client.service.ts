import type {
  Dispatcher,
} from '../types/dispatcher-client.types.js';

const identityServiceUrl = process.env.IDENTITY_SERVICE_URL;
const internalApiKey = process.env.IDENTITY_SERVICE_API_KEY;

export const getActiveDispatchers = async (): Promise<Dispatcher[]> => {
  if (!identityServiceUrl || !internalApiKey) {
    throw new Error('Identity Service configuration is missing.');
  }

  const response = await fetch(
    `${identityServiceUrl}/api/v1/internal/dispatchers`,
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
      `Identity Service returned HTTP ${response.status}.`,
    );
  }

  const result = await response.json() as {
    count: number;
    dispatchers: Dispatcher[];
  };

  return result.dispatchers;
};