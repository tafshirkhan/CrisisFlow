// createIncident() inserts an incident and returns the saved database record.
// listIncidents() retrieves records with optional status and priority filters.
// pool.query() is used only in this repository for these incident operations.

import { pool } from '../config/database.js';
import type { PoolClient } from 'pg';
import type {
  CreateIncidentBody,
  ListIncidentsQuery,
} from '../types/incident.types.js';


//Post a incident
// export const createIncident = async (
//   referenceNumber: string,
//   incident: CreateIncidentBody,
// ) => {
//   const result = await pool.query(
//     `INSERT INTO incidents (
//       reference_number,
//       type,
//       description,
//       latitude,
//       longitude,
//       address,
//       reported_by,
//       people_affected,
//       additional_information
//     )
//     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
//     RETURNING
//       id,
//       reference_number,
//       type,
//       description,
//       priority,
//       status,
//       latitude,
//       longitude,
//       address,
//       reported_by,
//       people_affected,
//       additional_information,
//       created_at,
//       updated_at`,
//     [
//       referenceNumber,
//       incident.type,
//       incident.description.trim(),
//       incident.latitude ?? null,
//       incident.longitude ?? null,
//       incident.address ?? null,
//       incident.reportedBy ?? null,
//       incident.peopleAffected ?? 1,
//       incident.additionalInformation?.trim() || null,
//     ],
//   );

//   return result.rows[0];
// };


//Every newly created incident receives an initial history entry, typically NULL → REPORTED
export const createIncident = async (
  referenceNumber: string,
  incident: CreateIncidentBody,
) => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO incidents (
        reference_number,
        type,
        description,
        priority,
        latitude,
        longitude,
        address,
        reported_by,
        reporter_id,
        people_affected,
        additional_information
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING
        id,
        reference_number,
        type,
        description,
        priority,
        status,
        latitude,
        longitude,
        address,
        reported_by,
        reporter_id,
        people_affected,
        additional_information,
        created_at,
        updated_at`,
      [
        referenceNumber,
        incident.type,
        incident.description.trim(),
        incident.priority,
        incident.latitude ?? null,
        incident.longitude ?? null,
        incident.address ?? null,
        incident.reportedBy ?? null,
        incident.reporterId ?? null,
        incident.peopleAffected ?? 1,
        incident.additionalInformation?.trim() || null,
      ],
    );

    const createdIncident = result.rows[0];

    await client.query(
      `INSERT INTO incident_status_history (
        incident_id,
        previous_status,
        new_status,
        changed_at
      )
      VALUES ($1, $2, $3, $4)`,
      [
        createdIncident.id,
        null,
        createdIncident.status,
        createdIncident.created_at,
      ],
    );

    await client.query('COMMIT');

    return createdIncident;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};


//Get all the incidents

export const listIncidents = async (
  query: ListIncidentsQuery,
  reporterId?: string,
) => {
  const { status, priority } = query;
  const limit = query.limit ?? 20;
  const offset = query.offset ?? 0;

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (reporterId) {
    values.push(reporterId);
    conditions.push(`reporter_id = $${values.length}`);
  }

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  if (priority) {
    values.push(priority);
    conditions.push(`priority = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  const countResult = await pool.query(
    `SELECT COUNT(*) AS total
     FROM incidents
     ${whereClause}`,
    values,
  );

  const total = Number(countResult.rows[0].total);

  const result = await pool.query(
    `SELECT
       id,
       reference_number,
       type,
       description,
       priority,
       status,
       latitude,
       longitude,
       address,
       reported_by,
       reporter_id,
       people_affected,
       additional_information,
       created_at,
       updated_at
     FROM incidents
     ${whereClause}
     ORDER BY created_at DESC, id DESC
     LIMIT $${values.length + 1}
     OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );

  return {
    data: result.rows,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + result.rows.length < total,
    },
  };
};

//Get specefic incident
export const findIncidentById = async (
  id: string,
  reporterId?: string,
) => {
  const result = await pool.query(
    `SELECT
       id,
       reference_number,
       type,
       description,
       priority,
       status,
       latitude,
       longitude,
       address,
       reported_by,
       reporter_id,
       people_affected,
       additional_information,
       created_at,
       updated_at
     FROM incidents
     WHERE id = $1
       AND ($2::uuid IS NULL OR reporter_id = $2::uuid)`,
    [id, reporterId ?? null],
  );

  return result.rows[0] ?? null;
};

//
export const findIncidentByIdForReporter = async (
  id: string,
  reporterId: string,
) => {
  const result = await pool.query(
    `SELECT
       id,
       reference_number,
       type,
       description,
       priority,
       status,
       latitude,
       longitude,
       address,
       reported_by,
       reporter_id,
       people_affected,
       additional_information,
       created_at,
       updated_at
     FROM incidents
     WHERE id = $1
       AND reporter_id = $2`,
    [id, reporterId],
  );

  return result.rows[0] ?? null;
};


//Find incident by reference number
export const findIncidentByReferenceNumber = async (
  referenceNumber: string,
  reporterId?: string,
) => {
  const result = await pool.query(
    `SELECT
       id,
       reference_number,
       type,
       description,
       priority,
       status,
       latitude,
       longitude,
       address,
       reported_by,
       reporter_id,
       people_affected,
       additional_information,
       created_at,
       updated_at
     FROM incidents
     WHERE reference_number = $1
     AND ($2::uuid IS NULL OR reporter_id = $2::uuid)`,
    [referenceNumber.trim().toUpperCase(), reporterId ?? null,],
  );
  //Uses $1 parameterisation to prevent SQL injection.
  //$1 matches the incident reference number.
//$2 matches the authenticated citizen's ID.
  return result.rows[0] ?? null;
};



//Update Incident Status
// Why expectedStatus? The SQL updates the incident only if its status still matches the status we previously read.
//if two dispatchers try to update the same incident simultaneously, this condition helps prevent the second update from silently overwriting a change made by the first

// export const updateIncidentStatus = async (
//   id: string,
//   expectedStatus: string,
//   newStatus: string,
// ) => {
//   const result = await pool.query(
//     `UPDATE incidents
//      SET status = $3,
//          updated_at = NOW()
//      WHERE id = $1
//        AND status = $2
//      RETURNING
//        id,
//        reference_number,
//        type,
//        description,
//        priority,
//        status,
//        latitude,
//        longitude,
//        address,
//        reported_by,
//        people_affected,
//        additional_information,
//        created_at,
//        updated_at`,
//     [id, expectedStatus, newStatus],
//   );

//   return result.rows[0] ?? null;
// };


//The incident update and history insert happen in the same transaction
export const updateIncidentStatus = async (
  id: string,
  expectedStatus: string,
  newStatus: string,
) => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE incidents
       SET status = $3,
           updated_at = NOW()
       WHERE id = $1
         AND status = $2
       RETURNING
         id,
         reference_number,
         type,
         description,
         priority,
         status,
         latitude,
         longitude,
         address,
         reported_by,
         reporter_id,
         people_affected,
         additional_information,
         created_at,
         updated_at`,
      [id, expectedStatus, newStatus],
    );

    const incident = result.rows[0] ?? null;

    if (!incident) {
      await client.query('ROLLBACK');
      return null;
    }

    await client.query(
      `INSERT INTO incident_status_history (
         incident_id,
         previous_status,
         new_status
       )
       VALUES ($1, $2, $3)`,
      [id, expectedStatus, newStatus],
    );

    await client.query('COMMIT');

    return incident;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};


export const listIncidentStatusHistory = async (
  incidentId: string,
) => {
  const result = await pool.query(
    `SELECT
       id,
       incident_id,
       previous_status,
       new_status,
       changed_at
     FROM incident_status_history
     WHERE incident_id = $1
     ORDER BY changed_at ASC, id ASC`,
    [incidentId],
  );

  return result.rows;
};


//For dashboard statistics data
export const getDashboardStats = async () => {
  const query = `
    SELECT
      COUNT(*)::INT AS total_incidents,

      COUNT(*) FILTER (
        WHERE status IN (
          'REPORTED',
          'RECEIVED',
          'UNDER_REVIEW',
          'VERIFIED',
          'PRIORITISED'
        )
      )::INT AS awaiting_response,

      COUNT(*) FILTER (
        WHERE priority = 'CRITICAL'
          AND status NOT IN (
            'RESOLVED',
            'CLOSED',
            'REJECTED',
            'CANCELLED',
            'DUPLICATE'
          )
      )::INT AS critical_incidents,

      COUNT(*) FILTER (
        WHERE status IN ('REPORTED', 'RECEIVED')
      )::INT AS reported,

      COUNT(*) FILTER (
        WHERE status IN (
          'UNDER_REVIEW',
          'VERIFIED',
          'PRIORITISED'
        )
      )::INT AS under_review,

      COUNT(*) FILTER (
        WHERE status IN ('DISPATCHING', 'ASSIGNED')
      )::INT AS dispatched,

      COUNT(*) FILTER (
        WHERE status IN ('RESOLVED', 'CLOSED')
      )::INT AS resolved

    FROM incidents;
  `;

  const result = await pool.query(query);

  return result.rows[0];
};


//counts incidents that transitioned to RESOLVED during today's Dublin
export const getResolvedTodayCount = async (): Promise<number> => {
  const query = `
    SELECT COUNT(*)::INT AS resolved_today
    FROM incident_status_history
    WHERE new_status = 'RESOLVED'
      AND changed_at >= (
        date_trunc('day', NOW() AT TIME ZONE 'Europe/Dublin')
        AT TIME ZONE 'Europe/Dublin'
      )
      AND changed_at < (
        (date_trunc('day', NOW() AT TIME ZONE 'Europe/Dublin') + INTERVAL '1 day')
        AT TIME ZONE 'Europe/Dublin'
      );
  `;

  const result = await pool.query<{ resolved_today: number }>(query);

  return result.rows[0].resolved_today;
};


