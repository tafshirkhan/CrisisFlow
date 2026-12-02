
import { useState } from 'react';

import type {
  AdminUser,
  ManageableRole,
} from '../types/admin.types';

interface RoleChangeModalProps {
  user: AdminUser;
  saving: boolean;
  onClose: () => void;
  onConfirm: (role: ManageableRole) => void;
}

const availableRoles: ManageableRole[] = [
  'CITIZEN',
  'RESPONDER',
  'DISPATCHER',
];

export default function RoleChangeModal({
  user,
  saving,
  onClose,
  onConfirm,
}: RoleChangeModalProps) {
  const [selectedRole, setSelectedRole] =
    useState<ManageableRole>(user.role as ManageableRole);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedRole === user.role) return;

    onConfirm(selectedRole);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-gray-900">
          Change User Role
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Change the role assigned to{' '}
          <span className="font-semibold">{user.full_name}</span>.
        </p>

        <div className="mt-4 rounded-lg bg-gray-50 p-3">
          <p className="text-sm text-gray-500">Email</p>
          <p className="text-sm font-medium text-gray-800">
            {user.email}
          </p>

          <p className="mt-3 text-sm text-gray-500">Current role</p>
          <p className="text-sm font-medium text-gray-800">
            {user.role}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <label
            htmlFor="new-role"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Select new role
          </label>

          <select
            id="new-role"
            value={selectedRole}
            onChange={(event) =>
              setSelectedRole(event.target.value as ManageableRole)
            }
            disabled={saving}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {availableRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || selectedRole === user.role}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Updating...' : 'Update Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
