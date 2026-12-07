CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    incident_id UUID NOT NULL,
    responder_id UUID NOT NULL,
    assigned_by UUID NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,

    CONSTRAINT assignments_status_valid
        CHECK (
            status IN (
                'ACTIVE',
                'COMPLETED',
                'CANCELLED',
                'REASSIGNED'
            )
        )
);

CREATE INDEX IF NOT EXISTS idx_assignments_incident_id
    ON assignments(incident_id);

CREATE INDEX IF NOT EXISTS idx_assignments_responder_id
    ON assignments(responder_id);

CREATE INDEX IF NOT EXISTS idx_assignments_status
    ON assignments(status);

CREATE UNIQUE INDEX IF NOT EXISTS idx_assignments_one_active_per_incident
    ON assignments(incident_id)
    WHERE status = 'ACTIVE';





CREATE TABLE IF NOT EXISTS resolution_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    assignment_id UUID NOT NULL UNIQUE
        REFERENCES assignments(id),

    responder_id UUID NOT NULL,

    outcome VARCHAR(30) NOT NULL,

    summary TEXT NOT NULL,

    people_assisted INTEGER NOT NULL DEFAULT 0,

    additional_notes TEXT,

    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT resolution_reports_outcome_valid
        CHECK (
            outcome IN (
                'RESOLVED',
                'PARTIALLY_RESOLVED',
                'UNABLE_TO_RESOLVE'
            )
        ),

    CONSTRAINT resolution_reports_people_assisted_valid
        CHECK (people_assisted >= 0),

    CONSTRAINT resolution_reports_summary_not_empty
        CHECK (LENGTH(TRIM(summary)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_resolution_reports_responder_id
    ON resolution_reports(responder_id);