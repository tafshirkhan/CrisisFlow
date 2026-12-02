
import { Search, UserCog } from 'lucide-react';

import type { AdminUser } from '../types/admin.types';
import RoleBadge from './RoleBadge';

interface UserTableProps {
  users: AdminUser[];
  currentUserId: string;
  searchTerm: string;
  selectedRole: string;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: string) => void;
  onChangeRole: (user: AdminUser) => void;
}

export default function UserTable({
  users,
  currentUserId,
  searchTerm,
  selectedRole,
  onSearchChange,
  onRoleFilterChange,
  onChangeRole,
}: UserTableProps) {
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole =
      selectedRole === 'ALL' || user.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={selectedRole}
          onChange={(event) => onRoleFilterChange(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
        >
          <option value="ALL">All Roles</option>
          <option value="CITIZEN">Citizen</option>
          <option value="RESPONDER">Responder</option>
          <option value="DISPATCHER">Dispatcher</option>
          <option value="ADMIN">Administrator</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-5 py-4 font-semibold">User</th>
              <th className="px-5 py-4 font-semibold">Role</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Joined</th>
              <th className="px-5 py-4 text-right font-semibold">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {filteredUsers.map((user) => {
              const isAdmin = user.role === 'ADMIN';
              const isCurrentUser = user.id === currentUserId;

              return (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">
                      {user.full_name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {user.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <RoleBadge role={user.role} />
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        user.is_active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => onChangeRole(user)}
                      disabled={isAdmin || isCurrentUser || !user.is_active}
                      title={
                        isAdmin
                          ? 'Administrator roles are protected'
                          : isCurrentUser
                            ? 'You cannot change your own role'
                            : !user.is_active
                              ? 'Inactive accounts cannot be modified'
                              : 'Change user role'
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <UserCog size={15} />
                      Change Role
                    </button>
                  </td>
                </tr>
              );
            })}

            {filteredUsers.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-10 text-center text-sm text-gray-500"
                >
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
        Showing {filteredUsers.length} of {users.length} users
      </div>
    </div>
  );
}
