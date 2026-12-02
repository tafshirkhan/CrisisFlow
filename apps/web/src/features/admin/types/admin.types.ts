
export type ManageableRole =
  | 'CITIZEN'
  | 'RESPONDER'
  | 'DISPATCHER';

export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  role: ManageableRole | 'ADMIN';
  is_active: boolean;
  created_at: string;
}

export interface GetUsersResponse {
  count: number;
  users: AdminUser[];
}

export interface UpdateUserRoleInput {
  role: ManageableRole;
}

export interface UpdateUserRoleResponse {
  message: string;
}
