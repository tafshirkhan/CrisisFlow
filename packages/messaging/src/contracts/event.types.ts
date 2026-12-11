
export interface EventEnvelope<T = unknown> {
  eventId: string;
  eventType: string;
  eventVersion: number;
  occurredAt: string;
  producer: string;
  data: T;
}

export interface IncidentReportedEvent {
  incidentId: string;
  referenceNumber: string;
  reporterId: string;
  type: string;
  priority: string;
  address: string | null;
}

export interface IncidentStatusUpdatedEvent {
  incidentId: string;
  referenceNumber: string;
  reporterId: string;
  previousStatus: string;
  newStatus: string;
}

export interface AssignmentCreatedEvent {
  assignmentId: string;
  incidentId: string;
  responderId: string;
  assignedBy: string;
}

export interface ResolutionReportSubmittedEvent {
  assignmentId: string;
  incidentId: string;
  responderId: string;
  outcome: string;
}
