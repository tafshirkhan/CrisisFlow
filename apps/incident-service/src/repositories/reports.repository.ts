import { pool } from '../config/database.js';
import { SLA_RESPONSE_TARGETS } from '../constants/sla.constants.js';

export interface ReportsDateFilter {
  startDate: string;
  endDate: string;
}

// Summary statistics
export const getReportsSummary = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      SELECT
        COUNT(*)::INT AS total_incidents,

        COUNT(*) FILTER (
          WHERE priority = 'CRITICAL'
        )::INT AS critical_incidents,

        COUNT(*) FILTER (
          WHERE status IN ('RESOLVED', 'CLOSED')
        )::INT AS resolved_incidents,

        COUNT(*) FILTER (
          WHERE status NOT IN (
            'RESOLVED',
            'CLOSED',
            'REJECTED',
            'CANCELLED',
            'DUPLICATE'
          )
        )::INT AS active_incidents

      FROM incidents
      WHERE created_at >= $1::date
        AND created_at < ($2::date + INTERVAL '1 day');
    `,
    [startDate, endDate],
  );

  return result.rows[0];
};

// Daily incident trends
//generate_series() generates every date between the selected dates
//COALESCE() changes missing incident counts to 0
export const getIncidentTrends = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      WITH date_series AS (
        SELECT generate_series(
          $1::date,
          $2::date,
          INTERVAL '1 day'
        )::date AS report_date
      ),

      daily_incidents AS (
        SELECT
          (created_at AT TIME ZONE 'Europe/Dublin')::date AS report_date,
          COUNT(*)::INT AS total

        FROM incidents

        WHERE created_at >= $1::date::timestamp
              AT TIME ZONE 'Europe/Dublin'
          AND created_at < ($2::date + INTERVAL '1 day')
              AT TIME ZONE 'Europe/Dublin'

        GROUP BY 1
      )

      SELECT
        date_series.report_date::TEXT AS date,
        COALESCE(daily_incidents.total, 0)::INT AS total

      FROM date_series

      LEFT JOIN daily_incidents
        ON date_series.report_date = daily_incidents.report_date

      ORDER BY date_series.report_date;
    `,
    [startDate, endDate],
  );

  return result.rows;
};

// Incident distribution by type
export const getIncidentTypeDistribution = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      SELECT
        type,
        COUNT(*)::INT AS total

      FROM incidents

      WHERE created_at >= $1::date::timestamp
            AT TIME ZONE 'Europe/Dublin'
        AND created_at < ($2::date + INTERVAL '1 day')
            AT TIME ZONE 'Europe/Dublin'

      GROUP BY type
      ORDER BY total DESC, type ASC;
    `,
    [startDate, endDate],
  );

  return result.rows;
};

// Incident distribution by priority
export const getIncidentPriorityDistribution = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      SELECT
        priority,
        COUNT(*)::INT AS total

      FROM incidents

      WHERE created_at >= $1::date::timestamp
            AT TIME ZONE 'Europe/Dublin'
        AND created_at < ($2::date + INTERVAL '1 day')
            AT TIME ZONE 'Europe/Dublin'

      GROUP BY priority
      ORDER BY
        CASE priority
          WHEN 'CRITICAL' THEN 1
          WHEN 'HIGH' THEN 2
          WHEN 'MEDIUM' THEN 3
          WHEN 'LOW' THEN 4
        END;
    `,
    [startDate, endDate],
  );

  return result.rows;
};

// Incident distribution by status
export const getIncidentStatusDistribution = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      SELECT
        status,
        COUNT(*)::INT AS total

      FROM incidents

      WHERE created_at >= $1::date::timestamp
            AT TIME ZONE 'Europe/Dublin'
        AND created_at < ($2::date + INTERVAL '1 day')
            AT TIME ZONE 'Europe/Dublin'

      GROUP BY status
      ORDER BY total DESC, status ASC;
    `,
    [startDate, endDate],
  );

  return result.rows;
};


export const getResponsePerformance = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      WITH incident_events AS (
        SELECT
          i.id,
          i.created_at,

          MIN(h.changed_at) FILTER (
            WHERE h.new_status = 'DISPATCHED'
          ) AS dispatched_at,

          MIN(h.changed_at) FILTER (
            WHERE h.new_status = 'RESOLVED'
          ) AS resolved_at

        FROM incidents i

        LEFT JOIN incident_status_history h
          ON h.incident_id = i.id

        WHERE i.created_at >= $1::date::timestamp
                AT TIME ZONE 'Europe/Dublin'
          AND i.created_at < ($2::date + INTERVAL '1 day')
                AT TIME ZONE 'Europe/Dublin'

        GROUP BY i.id, i.created_at
      )

      SELECT
        COUNT(*) FILTER (
          WHERE dispatched_at IS NOT NULL
        )::INT AS total_dispatched,

        COUNT(*) FILTER (
          WHERE resolved_at IS NOT NULL
        )::INT AS total_resolved,

        ROUND(
          AVG(
            EXTRACT(EPOCH FROM (dispatched_at - created_at)) / 60
          ) FILTER (
            WHERE dispatched_at IS NOT NULL
              AND dispatched_at >= created_at
          )
        , 2) AS average_response_minutes,

        ROUND(
          AVG(
            EXTRACT(EPOCH FROM (resolved_at - created_at)) / 60
          ) FILTER (
            WHERE resolved_at IS NOT NULL
              AND resolved_at >= created_at
          )
        , 2) AS average_resolution_minutes

      FROM incident_events;
    `,
    [startDate, endDate],
  );

  return result.rows[0];
};


////sla_met: Dispatched within the priority-specific target.
//sla_breached: Dispatched after the target.
//pending_dispatch: Not yet dispatched.
//overdue_pending: Not dispatched and already beyond the target
//compliance_rate: Percentage of dispatched incidents meeting their targets.
export const getSlaPerformance = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      WITH incident_events AS (
        SELECT
          i.id,
          i.priority,
          i.status,
          i.created_at,

          MIN(h.changed_at) FILTER (
            WHERE h.new_status = 'DISPATCHED'
          ) AS dispatched_at

        FROM incidents i

        LEFT JOIN incident_status_history h
          ON h.incident_id = i.id

        WHERE i.created_at >= $1::date::timestamp
                AT TIME ZONE 'Europe/Dublin'
          AND i.created_at < ($2::date + INTERVAL '1 day')
                AT TIME ZONE 'Europe/Dublin'

        GROUP BY i.id, i.priority, i.status ,i.created_at
      ),

      sla_results AS (
        SELECT
          id,
          priority,
          status,
          created_at,
          dispatched_at,

          CASE priority
            WHEN 'CRITICAL' THEN $3::INT
            WHEN 'HIGH' THEN $4::INT
            WHEN 'MEDIUM' THEN $5::INT
            WHEN 'LOW' THEN $6::INT
          END AS target_minutes,

          EXTRACT(
            EPOCH FROM (dispatched_at - created_at)
          ) / 60 AS response_minutes

        FROM incident_events
      )

      SELECT
        COUNT(*) FILTER (
          WHERE dispatched_at IS NOT NULL
            AND response_minutes >= 0
            AND response_minutes <= target_minutes
        )::INT AS sla_met, 

        COUNT(*) FILTER (
          WHERE dispatched_at IS NOT NULL
            AND response_minutes > target_minutes
        )::INT AS sla_breached,

        COUNT(*) FILTER (
          WHERE dispatched_at IS NULL
           AND status NOT IN (
            'RESOLVED',
            'CLOSED',
            'REJECTED',
            'CANCELLED',
            'DUPLICATE'
            )
        )::INT AS pending_dispatch,

        COUNT(*) FILTER (
          WHERE dispatched_at IS NULL
           AND status NOT IN (
            'RESOLVED',
            'CLOSED',
            'REJECTED',
            'CANCELLED',
            'DUPLICATE'
            )
            AND EXTRACT(EPOCH FROM (NOW() - created_at)) / 60
                > target_minutes
        )::INT AS overdue_pending,

        ROUND(
          100.0 *
          COUNT(*) FILTER (
            WHERE dispatched_at IS NOT NULL
              AND response_minutes >= 0
              AND response_minutes <= target_minutes
          )
          /
          NULLIF(
            COUNT(*) FILTER (
              WHERE dispatched_at IS NOT NULL
                AND response_minutes >= 0
            ),
            0
          ),
          2
        ) AS compliance_rate

      FROM sla_results;
    `,
    [
      startDate,
      endDate,
      SLA_RESPONSE_TARGETS.CRITICAL,
      SLA_RESPONSE_TARGETS.HIGH,
      SLA_RESPONSE_TARGETS.MEDIUM,
      SLA_RESPONSE_TARGETS.LOW,
    ],
  );

  return result.rows[0];
};

//It will always return four priority records
//Each records will contails these priority,target_minutes,sla_met,sla_breached ,pending_dispatch,overdue_pending,compliance_rate
export const getSlaPerformanceByPriority = async (
  { startDate, endDate }: ReportsDateFilter,
) => {
  const result = await pool.query(
    `
      WITH priority_targets AS (
        SELECT *
        FROM (
          VALUES
            ('CRITICAL', $3::INT),
            ('HIGH', $4::INT),
            ('MEDIUM', $5::INT),
            ('LOW', $6::INT)
        ) AS targets(priority, target_minutes)
      ),

      incident_events AS (
        SELECT
          i.id,
          i.priority,
          i.status,
          i.created_at,

          MIN(h.changed_at) FILTER (
            WHERE h.new_status = 'DISPATCHED'
          ) AS dispatched_at

        FROM incidents i

        LEFT JOIN incident_status_history h
          ON h.incident_id = i.id

        WHERE i.created_at >= $1::date::timestamp
                AT TIME ZONE 'Europe/Dublin'
          AND i.created_at < ($2::date + INTERVAL '1 day')
                AT TIME ZONE 'Europe/Dublin'

        GROUP BY i.id, i.priority, i.status, i.created_at
      ),

      sla_results AS (
        SELECT
          e.id,
          e.priority,
          e.status,
          e.created_at,
          e.dispatched_at,
          t.target_minutes,

          EXTRACT(
            EPOCH FROM (e.dispatched_at - e.created_at)
          ) / 60 AS response_minutes

        FROM incident_events e
        INNER JOIN priority_targets t
          ON t.priority = e.priority
      )

      SELECT
        t.priority,
        t.target_minutes,

        COUNT(s.id) FILTER (
          WHERE s.dispatched_at IS NOT NULL
            AND s.response_minutes >= 0
            AND s.response_minutes <= t.target_minutes
        )::INT AS sla_met,

        COUNT(s.id) FILTER (
          WHERE s.dispatched_at IS NOT NULL
            AND s.response_minutes > t.target_minutes
        )::INT AS sla_breached,

        COUNT(s.id) FILTER (
          WHERE s.dispatched_at IS NULL
            AND s.status NOT IN (
              'RESOLVED',
              'CLOSED',
              'REJECTED',
              'CANCELLED',
              'DUPLICATE'
            )
        )::INT AS pending_dispatch,

        COUNT(s.id) FILTER (
          WHERE s.dispatched_at IS NULL
            AND s.status NOT IN (
              'RESOLVED',
              'CLOSED',
              'REJECTED',
              'CANCELLED',
              'DUPLICATE'
            )
            AND EXTRACT(EPOCH FROM (NOW() - s.created_at)) / 60
                > t.target_minutes
        )::INT AS overdue_pending,

        ROUND(
          100.0 *
          COUNT(s.id) FILTER (
            WHERE s.dispatched_at IS NOT NULL
              AND s.response_minutes >= 0
              AND s.response_minutes <= t.target_minutes
          )
          /
          NULLIF(
            COUNT(s.id) FILTER (
              WHERE s.dispatched_at IS NOT NULL
                AND s.response_minutes >= 0
            ),
            0
          ),
          2
        ) AS compliance_rate

      FROM priority_targets t

      LEFT JOIN sla_results s
        ON s.priority = t.priority

      GROUP BY t.priority, t.target_minutes

      ORDER BY
        CASE t.priority
          WHEN 'CRITICAL' THEN 1
          WHEN 'HIGH' THEN 2
          WHEN 'MEDIUM' THEN 3
          WHEN 'LOW' THEN 4
        END;
    `,
    [
      startDate,
      endDate,
      SLA_RESPONSE_TARGETS.CRITICAL,
      SLA_RESPONSE_TARGETS.HIGH,
      SLA_RESPONSE_TARGETS.MEDIUM,
      SLA_RESPONSE_TARGETS.LOW,
    ],
  );

  return result.rows;
};
