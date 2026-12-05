
import type { FastifyInstance } from 'fastify';
import { authorize } from '../services/authorize.js';
import {
  getAllUsers,
  getUsersByIds,
  changeUserRole,
} from '../services/admin.service.js';
import type { ManageableRole } from '../types/user.types.js';

const manageableRoles: ManageableRole[] = [
  'CITIZEN',
  'RESPONDER',
  'DISPATCHER',
];

export async function adminRoutes(app: FastifyInstance) {
  // Get all registered users
  app.get(
    '/users',
    {
      preHandler: [authorize('ADMIN')],
    },
    async (_request, reply) => {
      try {
        const users = await getAllUsers();

        return reply.code(200).send({
          count: users.length,
          users,
        });
      } catch (error) {
        app.log.error(error, 'Failed to retrieve users');

        return reply.code(500).send({
          message: 'Failed to retrieve users.',
        });
      }
    },
  );

  // Change an existing user's role
  app.patch<{
    Params: { id: string };
    Body: { role: ManageableRole };
  }>(
    '/users/:id/role',
    {
      preHandler: [authorize('ADMIN')],
    },
    async (request, reply) => {
      const { id } = request.params;
      const { role } = request.body ?? {};

      if (!id) {
        return reply.code(400).send({
          message: 'User ID is required.',
        });
      }

      if (!manageableRoles.includes(role)) {
        return reply.code(400).send({
          message: 'Invalid role. Use CITIZEN, RESPONDER or DISPATCHER.',
        });
      }

      try {
        await changeUserRole(id, role);

        return reply.code(200).send({
          message: 'User role updated successfully.',
          userId: id,
          role,
        });
      } catch (error) {
        const errorCode =
          error instanceof Error ? error.message : '';

        switch (errorCode) {
          case 'USER_NOT_FOUND':
            return reply.code(404).send({
              message: 'User not found.',
            });

          case 'USER_INACTIVE':
            return reply.code(400).send({
              message: 'Cannot change the role of an inactive user.',
            });

          case 'ADMIN_ROLE_PROTECTED':
            return reply.code(403).send({
              message: 'Administrator roles cannot be changed here.',
            });

          case 'ROLE_UNCHANGED':
            return reply.code(409).send({
              message: 'User already has this role.',
            });

          default:
            app.log.error(error, 'Failed to update user role');

            return reply.code(500).send({
              message: 'Failed to update user role.',
            });
        }
      }
    },
  );

  // Get selected user names for displaying incident audit history.
  app.post<{
    Body: { userIds: string[] };
  }>(
    '/users/lookup',
    {
      preHandler: [authorize('ADMIN', 'DISPATCHER')],
    },
    async (request, reply) => {
      const { userIds } = request.body ?? {};

      if (
        !Array.isArray(userIds) ||
        !userIds.every(
          (id) => typeof id === 'string' && id.trim().length > 0,
        )
      ) {
        return reply.code(400).send({
          message: 'A valid array of user IDs is required.',
        });
      }

      try {
        const users = await getUsersByIds([...new Set(userIds)]);

        return reply.code(200).send({
          count: users.length,
          users,
        });
      } catch (error) {
        app.log.error(error, 'Failed to retrieve user names');

        return reply.code(500).send({
          message: 'Failed to retrieve user names.',
        });
      }
    },
  );
}
