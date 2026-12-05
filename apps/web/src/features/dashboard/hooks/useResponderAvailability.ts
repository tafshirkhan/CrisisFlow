
import { useCallback, useEffect, useState } from 'react';

import {
  getResponderAvailability,
  updateResponderAvailability,
} from '../api/responderAvailabilityApi';

interface UseResponderAvailabilityResult {
  isAvailable: boolean | null;
  loading: boolean;
  updating: boolean;
  error: string | null;
  updateAvailability: (value: boolean) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useResponderAvailability(): UseResponderAvailabilityResult {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const availability = await getResponderAvailability();
      setIsAvailable(availability);
    } catch (err) {
      console.error('Failed to fetch responder availability:', err);

      setError(
        'Unable to load your availability. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAvailability = async (value: boolean) => {
    try {
      setUpdating(true);
      setError(null);

      const availability = await updateResponderAvailability(value);
      setIsAvailable(availability);
    } catch (err) {
      console.error('Failed to update responder availability:', err);

      setError(
        'Unable to update your availability. Please try again.',
      );
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return {
    isAvailable,
    loading,
    updating,
    error,
    updateAvailability,
    refetch,
  };
}
//returns
//Current responder availability
//API loading
//Availability update in progress
//	API error message
//Updates availability
//reloads availability