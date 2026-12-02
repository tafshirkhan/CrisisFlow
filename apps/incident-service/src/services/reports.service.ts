
import {
  getReportsSummary,
  getIncidentTrends,
  getIncidentTypeDistribution,
  getIncidentPriorityDistribution,
  getIncidentStatusDistribution,
  getResponsePerformance,
  getSlaPerformance,
  getSlaPerformanceByPriority,
  type ReportsDateFilter,
} from '../repositories/reports.repository.js';

export const getReportsAnalytics = async (
  filters: ReportsDateFilter,
) => {
  const [
    summary,
    trends,
    typeDistribution,
    priorityDistribution,
    statusDistribution,
    responsePerformance,
    slaPerformance,
    slaPerformanceByPriority
  ] = await Promise.all([
    getReportsSummary(filters),
    getIncidentTrends(filters),
    getIncidentTypeDistribution(filters),
    getIncidentPriorityDistribution(filters),
    getIncidentStatusDistribution(filters),
    getResponsePerformance(filters),
    getSlaPerformance(filters),
    getSlaPerformanceByPriority(filters),

  ]);

  return {
    summary: {
      totalIncidents: summary.total_incidents,
      criticalIncidents: summary.critical_incidents,
      resolvedIncidents: summary.resolved_incidents,
      activeIncidents: summary.active_incidents,
    },
    trends,
    typeDistribution,
    priorityDistribution,
    statusDistribution,
    responsePerformance: {
      totalDispatched: responsePerformance.total_dispatched,
      totalResolved: responsePerformance.total_resolved,
      averageResponseMinutes: responsePerformance.average_response_minutes,
      averageResolutionMinutes: responsePerformance.average_resolution_minutes,
    },
    slaPerformance: {
        slaMet: slaPerformance.sla_met,
        slaBreached: slaPerformance.sla_breached,
        pendingDispatch: slaPerformance.pending_dispatch,
        overduePending: slaPerformance.overdue_pending,
        complianceRate: slaPerformance.compliance_rate,
    },
    slaPerformanceByPriority: slaPerformanceByPriority.map((item) => ({
      priority: item.priority,
      targetMinutes: item.target_minutes,
      slaMet: item.sla_met,
      slaBreached: item.sla_breached,
      pendingDispatch: item.pending_dispatch,
      overduePending: item.overdue_pending,
      complianceRate: item.compliance_rate,
    })),
  };
};
