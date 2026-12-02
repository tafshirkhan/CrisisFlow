
import { useCallback, useEffect, useState } from 'react';

import { getAllUsers } from '../api/adminApi';
import type { AdminUser } from '../types/admin.types';

export function useUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getAllUsers();

      setUsers(response.users);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Unable to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  //Users: 	Stores the registered users
  // Indicates whether users are loading
  return {
    users,
    loading,
    error,
    refreshUsers: fetchUsers,
  };
}
