
import {
  findAllUsers,
  findUsersByIds,
  updateUserRole,
} from '../repositories/user.repository.js';

import type { ManageableRole } from '../types/user.types.js';

export async function getAllUsers() {
  return findAllUsers();
}

export async function getUsersByIds(userIds: string[]) {
  return findUsersByIds(userIds);
}

export async function changeUserRole(
  userId: string,
  role: ManageableRole,
): Promise<void> {
  await updateUserRole(userId, role);
}
