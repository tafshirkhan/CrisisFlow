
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

  created_at: string;
}

export interface GetAuditLogsResponse {
  data: AuditLog[];
}
