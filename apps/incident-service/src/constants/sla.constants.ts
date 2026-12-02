//SLA defines the expected time or level of service within which a task should be completed.
//SLA defines the maximum expected response time for an emergency based on its priority
import type { IncidentPriority } from '../types/incident.types.js';

export const SLA_RESPONSE_TARGETS: Record<IncidentPriority, number> = {
  CRITICAL: 60,
  HIGH: 90,
  MEDIUM: 120,
  LOW: 160,
};
