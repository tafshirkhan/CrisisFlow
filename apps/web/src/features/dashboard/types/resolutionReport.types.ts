export type ResolutionOutcome =
  | 'RESOLVED'
  | 'PARTIALLY_RESOLVED'
  | 'UNABLE_TO_RESOLVE';

export interface SubmitResolutionReportRequest {
  outcome: ResolutionOutcome;
  summary: string;
  peopleAssisted: number;
  additionalNotes?: string;
}