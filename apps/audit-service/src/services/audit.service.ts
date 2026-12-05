import {
  createAuditLog,
  getAuditLogsByEntity,
  getAllAuditLogs,
} from '../repositories/audit.repository.js';

import type {
  AuditLog,
  CreateAuditLogInput,
} from '../types/audit.types.js';

//records an event.
export const recordAuditEvent = async (
  input: CreateAuditLogInput,
): Promise<AuditLog> => {
  return createAuditLog(input);
};

//retrieves the event history for an incident or another entity
export const getEntityAuditHistory = async (
  entityType: string,
  entityId: string,
): Promise<AuditLog[]> => {
  return getAuditLogsByEntity(entityType, entityId);
};

// Retrieves all audit events across the system.
export const getAllAuditEvents = async (): Promise<AuditLog[]> => {
  return getAllAuditLogs();
};