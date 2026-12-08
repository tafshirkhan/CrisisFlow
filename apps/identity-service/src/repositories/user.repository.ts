
import { pool } from '../config/database.js';
import type {
  CreateUserInput,
  ResponderRecord,
  UserRecord,
  ManageableRole ,
} from '../types/user.types.js';


// export interface CreateUserInput {
//   fullName: string;
//   email: string;
//   passwordHash: string;
// }

export async function findUserByEmail(
  email: string,
): Promise<UserRecord | undefined> {
  const result = await pool.query<UserRecord>(
    `SELECT id, full_name, email, password_hash, role, is_active, created_at
     FROM users
     WHERE email = $1`,
    [email],
  );

  return result.rows[0];
}

export async function createUser(
  input: CreateUserInput,
): Promise<UserRecord> {
  const result = await pool.query<UserRecord>(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, full_name, email, password_hash, role, is_active, created_at`,
    [
      input.fullName,
      input.email,
      input.passwordHash,
      input.role ?? 'CITIZEN',
    ],
  );

  return result.rows[0];
}

export async function findUserById(
  id: string,
): Promise<UserRecord | undefined> {
  const result = await pool.query<UserRecord>(
    `SELECT id, full_name, email, password_hash, role, is_active, created_at
     FROM users
     WHERE id = $1`,
    [id],
  );

  return result.rows[0];
}

export async function findActiveResponders(): Promise<ResponderRecord[]> {
  const result = await pool.query<ResponderRecord>(
    `SELECT
        u.id,
        u.full_name,
        json_build_object(
          'latitude', rp.latitude,
          'longitude', rp.longitude,
          'is_available', COALESCE(rp.is_available, FALSE)
        ) AS profile,
        COALESCE(
          json_agg(rs.skill) FILTER (WHERE rs.skill IS NOT NULL),
          '[]'::json
        ) AS skills
     FROM users u
     LEFT JOIN responder_profiles rp
       ON rp.user_id = u.id
     LEFT JOIN responder_skills rs
       ON rs.responder_id = u.id
     WHERE u.role = 'RESPONDER'
       AND u.is_active = TRUE
     GROUP BY
       u.id,
       u.full_name,
       rp.latitude,
       rp.longitude,
       rp.is_available
     ORDER BY u.full_name ASC, u.id ASC`,
  );

  return result.rows;
}

//Retrieves only active dispatcher accounts.
export async function findActiveDispatchers(): Promise<
  { id: string; full_name: string }[]
> {
  const result = await pool.query<{
    id: string;
    full_name: string;
  }>(
    `SELECT
        id,
        full_name
     FROM users
     WHERE role = 'DISPATCHER'
       AND is_active = TRUE
     ORDER BY full_name ASC, id ASC`,
  );

  return result.rows;
}


export async function findAllUsers() {
  const result = await pool.query(
    `SELECT
        id,
        full_name,
        email,
        role,
        is_active,
        created_at
     FROM users
     ORDER BY created_at DESC`,
  );

  return result.rows;
}

// Retrieve only user IDs and names for displaying audit history.
export async function findUsersByIds(
  userIds: string[],
): Promise<{ id: string; full_name: string }[]> {
  if (userIds.length === 0) {
    return [];
  }

  const result = await pool.query<{
    id: string;
    full_name: string;
  }>(
    `SELECT id, full_name
     FROM users
     WHERE id::text = ANY($1::text[])`,
    [userIds],
  );

  return result.rows;
}

//For promotion users
export async function updateUserRole(
  userId: string,
  newRole: ManageableRole,
): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock the user record during the role change.
    const existingUser = await client.query<{
      id: string;
      role: string;
      is_active: boolean;
    }>(
      `SELECT id, role, is_active
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [userId],
    );

    const user = existingUser.rows[0];

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    if (!user.is_active) {
      throw new Error('USER_INACTIVE');
    }

    if (user.role === 'ADMIN') {
      throw new Error('ADMIN_ROLE_PROTECTED');
    }

    if (user.role === newRole) {
      throw new Error('ROLE_UNCHANGED');
    }

    // Update the user's role.
    await client.query(
      `UPDATE users
       SET role = $1
       WHERE id = $2`,
      [newRole, userId],
    );

    if (newRole === 'RESPONDER') {
      // Create a profile or reactivate an existing profile.
      await client.query(
        `INSERT INTO responder_profiles (
           user_id,
           is_available
         )
         VALUES ($1, FALSE)
         ON CONFLICT (user_id)
         DO UPDATE SET is_available = FALSE`,
        [userId],
      );
    } else if (user.role === 'RESPONDER') {
      // Prevent a former responder from receiving new assignments.
      // Keep the profile and skills for historical purposes.
      await client.query(
        `UPDATE responder_profiles
         SET is_available = FALSE,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId],
      );
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

//ON CONFLICT: Imagine someone was previously a responder and later became a dispatcher.
//That person is promoted back to responder, their existing profile will be reused rather than causing a duplicate primary-key error



//Both verify that the account is active and still has the RESPONDER role.//
// retrieves the responder's current availability.
export async function findResponderAvailability(
  userId: string,
): Promise<boolean | undefined> {
  const result = await pool.query<{ is_available: boolean }>(
    `SELECT rp.is_available
     FROM responder_profiles rp
     INNER JOIN users u ON u.id = rp.user_id
     WHERE rp.user_id = $1
       AND u.role = 'RESPONDER'
       AND u.is_active = TRUE`,
    [userId],
  );

  return result.rows[0]?.is_available;
}

//updates availability in PostgreSQL.
export async function updateResponderAvailability(
  userId: string,
  isAvailable: boolean,
): Promise<boolean | undefined> {
  const result = await pool.query<{ is_available: boolean }>(
    `UPDATE responder_profiles rp
     SET is_available = $2,
         updated_at = NOW()
     FROM users u
     WHERE rp.user_id = $1
       AND u.id = rp.user_id
       AND u.role = 'RESPONDER'
       AND u.is_active = TRUE
     RETURNING rp.is_available`,
    [userId, isAvailable],
  );

  return result.rows[0]?.is_available;
}

