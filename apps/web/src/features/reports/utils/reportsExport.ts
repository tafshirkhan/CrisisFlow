
import type { ReportsAnalytics } from '../types/reports.types.js';

const escapeCsv = (value: string | number | null): string => {
  const text = value === null ? 'N/A' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export const exportReportsCsv = (
  data: ReportsAnalytics,
  period: string,
) => {
  const rows: (string | number | null)[][] = [
    ['CRISISFLOW - REPORTS & ANALYTICS'],
    ['Reporting period', `Last ${period} days`],
    ['Generated at', new Date().toLocaleString()],
    [],
    ['SUMMARY'],
    ['Metric', 'Value'],
    ['Total incidents', data.summary.totalIncidents],
    ['Critical incidents', data.summary.criticalIncidents],
    ['Resolved incidents', data.summary.resolvedIncidents],
    ['Active incidents', data.summary.activeIncidents],
    [],
    ['INCIDENT TRENDS'],
    ['Date', 'Total incidents'],
    ...data.trends.map((item) => [item.date, item.total]),
    [],
    ['INCIDENT TYPE DISTRIBUTION'],
    ['Incident type', 'Total'],
    ...data.typeDistribution.map((item) => [item.type, item.total]),
    [],
    ['PRIORITY DISTRIBUTION'],
    ['Priority', 'Total'],
    ...data.priorityDistribution.map((item) => [item.priority, item.total]),
    [],
    ['STATUS DISTRIBUTION'],
    ['Status', 'Total'],
    ...data.statusDistribution.map((item) => [item.status, item.total]),
    [],
    ['RESPONSE PERFORMANCE'],
    ['Metric', 'Value'],
    ['Total dispatched', data.responsePerformance.totalDispatched],
    ['Total resolved', data.responsePerformance.totalResolved],
    ['Average response time (minutes)', data.responsePerformance.averageResponseMinutes],
    ['Average resolution time (minutes)', data.responsePerformance.averageResolutionMinutes],
    [],
    ['SLA PERFORMANCE'],
    ['Metric', 'Value'],
    ['SLA met', data.slaPerformance.slaMet],
    ['SLA breached', data.slaPerformance.slaBreached],
    ['Pending dispatch', data.slaPerformance.pendingDispatch],
    ['Overdue pending', data.slaPerformance.overduePending],
    ['Compliance rate (%)', data.slaPerformance.complianceRate],
    [],
    ['SLA PERFORMANCE BY PRIORITY'],
    [
      'Priority',
      'Target (minutes)',
      'SLA met',
      'SLA breached',
      'Pending dispatch',
      'Overdue pending',
      'Compliance rate (%)',
    ],
    ...data.slaPerformanceByPriority.map((item) => [
      item.priority,
      item.targetMinutes,
      item.slaMet,
      item.slaBreached,
      item.pendingDispatch,
      item.overduePending,
      item.complianceRate,
    ]),
  ];

  const csvContent = rows
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `crisisflow-reports-last-${period}-days.csv`;
  link.click();

  URL.revokeObjectURL(url);
};
