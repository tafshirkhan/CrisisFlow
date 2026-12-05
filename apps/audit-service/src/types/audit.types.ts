//CreateAuditLogInput defines the information services send when recording an event
export interface CreateAuditLogInput {
  actorId?: string;
  actorRole?: string;

  action: string;
  entityType: string;
  entityId: string;

  description?: string;

  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;

  ipAddress?: string;
  userAgent?: string;
}

//AuditLog represents the record returned from PostgreSQL
export interface AuditLog {
  id: string;

  actor_id: string | null;
  actor_role: string | null;

  action: string;
  entity_type: string;
  entity_id: string;

  description: string | null;

  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;

  ip_address: string | null;
  user_agent: string | null;

  created_at: Date;
}