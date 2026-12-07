
export interface VerifyAssignmentResponse {
  isAssigned: boolean;
  assignment: {
    id: string;
    incident_id: string;
    responder_id: string;
    status: string;
  } | null;
}
