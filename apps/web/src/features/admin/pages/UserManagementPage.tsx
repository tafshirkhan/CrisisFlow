
import { useState } from 'react';
import { RefreshCw, Users } from 'lucide-react';

import { useAuth } from '../../auth/context/AuthContext';
import { updateUserRole } from '../api/adminApi';
import RoleChangeModal from '../components/RoleChangeModal';
import UserTable from '../components/UserTable';
import { useUsers } from '../hooks/useUsers';
import { CheckCircle2, X } from 'lucide-react';
import type {
  AdminUser,
  ManageableRole,
} from '../types/admin.types';

export default function UserManagementPage() {
  const [showToast, setShowToast] = useState(false);
  const { user } = useAuth(); //identifies the currently logged-in administrator
  const { users, loading, error, refreshUsers } = useUsers(); //fetches users from Identity Service.

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  async function handleRoleChange(role: ManageableRole) {
    if (!selectedUser) return;

    try {
      setSaving(true);
      setUpdateError(null);
      setSuccessMessage(null);

      await updateUserRole(selectedUser.id, role); //sends the PATCH request

      setSelectedUser(null);
      setSuccessMessage('User role updated successfully.');
      setShowToast(true);

      window.setTimeout(() => {
        setShowToast(false);
        setSuccessMessage(null);
      }, 5000);

      await refreshUsers();
    } catch (err) {
      console.error('Failed to update user role:', err);
      setUpdateError('Unable to update the user role. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {showToast && (
        <div className="fixed right-5 top-5 z-[100] flex items-center gap-3 rounded-lg border border-green-300 bg-green-50 px-5 py-4 shadow-lg animate-in slide-in-from-right duration-300">
          <CheckCircle2 className="h-5 w-5 text-green-600" />

          <p className="text-sm font-medium text-green-800">
            {successMessage}
          </p>

          <button
            type="button"
            onClick={() => {
              setShowToast(false);
              setSuccessMessage(null);
            }}
            className="ml-2 text-gray-400 hover:text-green-700"
          >
            <X size={16} />
          </button>
        </div>
      )}


      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            User Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage registered users and their system roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshUsers()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )} */}

      {updateError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {updateError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Users</p>
            <Users size={20} className="text-blue-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {users.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Citizens</p>
          <p className="mt-3 text-2xl font-bold text-blue-600">
            {users.filter((item) => item.role === 'CITIZEN').length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Responders</p>
          <p className="mt-3 text-2xl font-bold text-green-600">
            {users.filter((item) => item.role === 'RESPONDER').length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Dispatchers</p>
          <p className="mt-3 text-2xl font-bold text-purple-600">
            {users.filter((item) => item.role === 'DISPATCHER').length}
          </p>
        </div>
      </div>

      {loading && users.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          Loading users...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void refreshUsers()}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <UserTable
          users={users}
          currentUserId={user?.id ?? ''}
          searchTerm={searchTerm}
          selectedRole={selectedRole}
          onSearchChange={setSearchTerm}
          onRoleFilterChange={setSelectedRole}
          onChangeRole={setSelectedUser}
        />
      )}

      {selectedUser && (
        <RoleChangeModal
          user={selectedUser}
          saving={saving}
          onClose={() => setSelectedUser(null)}
          onConfirm={handleRoleChange}
        />
      )}
    </div>
  );
}
