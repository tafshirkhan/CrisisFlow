export type ResolutionOutcome =
  | 'RESOLVED'
  | 'PARTIALLY_RESOLVED'
  | 'UNABLE_TO_RESOLVE';

export interface ResolutionReport {
  id: string;
  assignment_id: string;
  responder_id: string;
  responder_name: string;
  incident_id: string;
  incident_reference_number: string;
  incident_type: string;
  incident_status: string;
  outcome: ResolutionOutcome;
  summary: string;
  people_assisted: number;
  additional_notes: string | null;
  submitted_at: string;
}

export interface ResolutionReportsResponse {
  count: number;
  reports: ResolutionReport[];
}