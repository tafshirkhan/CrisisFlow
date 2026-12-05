
import { pool } from '../config/database.js';
import type { AuditLog, CreateAuditLogInput } from '../types/audit.types.js';

//saves an audit event.
export const createAuditLog = async (
  input: CreateAuditLogInput,
): Promise<AuditLog> => {
  const query = `
    INSERT INTO audit_logs (
      actor_id,
      actor_role,
      action,
      entity_type,
      entity_id,
      description,
      old_values,
      new_values,
      ip_address,
      user_agent
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *
  `;

  const values = [
    input.actorId ?? null,
    input.actorRole ?? null,
    input.action,
    input.entityType,
    input.entityId,
    input.description ?? null,
    input.oldValues ? JSON.stringify(input.oldValues) : null,
    input.newValues ? JSON.stringify(input.newValues) : null,
    input.ipAddress ?? null,
    input.userAgent ?? null,
  ];

  const result = await pool.query<AuditLog>(query, values);

  return result.rows[0];
};

//retrieves the history of a particular incident or other entity
export const getAuditLogsByEntity = async (
  entityType: string,
  entityId: string,
): Promise<AuditLog[]> => {
  const query = `
    SELECT *
    FROM audit_logs
    WHERE entity_type = $1
      AND entity_id = $2
    ORDER BY created_at DESC
  `;

  const result = await pool.query<AuditLog>(query, [
    entityType,
    entityId,
  ]);

  return result.rows;
};


// Retrieves all audit events across the system.
export const getAllAuditLogs = async (): Promise<AuditLog[]> => {
  const query = `
    SELECT *
    FROM audit_logs
    ORDER BY created_at DESC
  `;

  const result = await pool.query<AuditLog>(query);

  return result.rows;
};
