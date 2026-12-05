
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    actor_id UUID,
    actor_role VARCHAR(50),

    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,

    description TEXT,

    old_values JSONB,
    new_values JSONB,

    ip_address INET,
    user_agent TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for retrieving an entity's audit history
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
ON audit_logs (entity_type, entity_id, created_at DESC);

-- Index for retrieving actions performed by a user
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor
ON audit_logs (actor_id, created_at DESC);

-- Index for filtering audit logs by action
CREATE INDEX IF NOT EXISTS idx_audit_logs_action
ON audit_logs (action);

-- Index for chronological audit log queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
ON audit_logs (created_at DESC);
