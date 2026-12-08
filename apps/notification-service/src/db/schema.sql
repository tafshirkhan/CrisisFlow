
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    recipient_user_id UUID NOT NULL,

    notification_type VARCHAR(50) NOT NULL
        CHECK (
            notification_type IN (
                'NEW_INCIDENT',
                'INCIDENT_ASSIGNED',
                'STATUS_UPDATED',
                'RESOLUTION_SUBMITTED',
                'SYSTEM'
            )
        ),

    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,

    related_incident_id UUID,
    related_assignment_id UUID,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ,

    metadata TEXT NOT NULL DEFAULT '{}',

    CONSTRAINT notifications_read_status_check
        CHECK (
            (is_read = FALSE AND read_at IS NULL)
            OR
            (is_read = TRUE AND read_at IS NOT NULL)
        )
);

-- Retrieve a user's notifications, newest first.
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_created
ON notifications (recipient_user_id, created_at);

-- Retrieve unread notifications efficiently.
CREATE INDEX IF NOT EXISTS idx_notifications_unread
ON notifications (recipient_user_id, is_read);

-- Find notifications associated with an incident.
CREATE INDEX IF NOT EXISTS idx_notifications_incident
ON notifications (related_incident_id);
