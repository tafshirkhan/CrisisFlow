
import { pool } from '../config/database.js';
import type { ResolutionReportRequest } from '../validation-schemas/resolution-report.schema.js';

export interface ResolutionReport {
  id: string;
  assignment_id: string;
  responder_id: string;
  outcome: string;
  summary: string;
  people_assisted: number;
  additional_notes: string | null;
  submitted_at: Date;
}

export const createResolutionReport = async (
  assignmentId: string,
  responderId: string,
  input: ResolutionReportRequest,
): Promise<ResolutionReport> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Verify that the assignment belongs to this responder
    // and is still active.
    const assignmentResult = await client.query(
      `
        SELECT id
        FROM assignments
        WHERE id = $1
          AND responder_id = $2
          AND status = 'ACTIVE'
        FOR UPDATE;
      `,
      [assignmentId, responderId],
    );

    if (assignmentResult.rows.length === 0) {
      throw new Error(
        'Assignment not found, not active, or not assigned to this responder.',
      );
    }

    const result = await client.query<ResolutionReport>(
      `
        INSERT INTO resolution_reports (
          assignment_id,
          responder_id,
          outcome,
          summary,
          people_assisted,
          additional_notes
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
      `,
      [
        assignmentId,
        responderId,
        input.outcome,
        input.summary,
        input.peopleAssisted,
        input.additionalNotes ?? null,
      ],
    );

    await client.query('COMMIT');

    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const findAllResolutionReports = async (): Promise<
  (ResolutionReport & { incident_id: string })[]
> => {
  const result = await pool.query<
    ResolutionReport & { incident_id: string }
  >(
    `
      SELECT
        rr.*,
        a.incident_id
      FROM resolution_reports rr
      INNER JOIN assignments a
        ON a.id = rr.assignment_id
      ORDER BY rr.submitted_at DESC;
    `,
  );

  return result.rows;
};
