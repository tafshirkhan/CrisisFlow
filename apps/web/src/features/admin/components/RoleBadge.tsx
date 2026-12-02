//For displaying readable role names instead of database enum values.
import type { ManageableRole } from '../types/admin.types';

interface RoleBadgeProps {
  role: ManageableRole | 'ADMIN';
}

const roleStyles: Record<string, string> = {
  CITIZEN: 'bg-blue-100 text-blue-700',
  RESPONDER: 'bg-green-100 text-green-700',
  DISPATCHER: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-red-100 text-red-700',
};

const roleLabels: Record<string, string> = {
  CITIZEN: 'Citizen',
  RESPONDER: 'Responder',
  DISPATCHER: 'Dispatcher',
  ADMIN: 'Administrator',
};

export default function RoleBadge({ role }: RoleBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${roleStyles[role]}`}
    >
      {roleLabels[role]}
    </span>
  );
}
