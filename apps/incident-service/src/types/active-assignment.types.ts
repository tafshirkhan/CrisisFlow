export interface ActiveAssignment {
  id: string;
  incident_id: string;
  responder_id: string;
  assigned_by: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'REASSIGNED';
  assigned_at: Date;
  completed_at: Date | null;
}