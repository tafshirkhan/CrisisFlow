
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ReportsAnalytics } from '../types/reports.types.js';

export const exportReportsPdf = (
  data: ReportsAnalytics,
  period: string,
) => {
  const doc = new jsPDF();

  const blue = [30, 64, 175] as const;

  // Report heading
  doc.setFontSize(20);
  doc.setTextColor(...blue);
  doc.text('CrisisFlow', 14, 18);

  doc.setFontSize(15);
  doc.setTextColor(30, 41, 59);
  doc.text('Reports & Analytics', 14, 28);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Reporting period: Last ${period} days`, 14, 36);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 42);

  let currentY = 52;

  const addSection = (
    title: string,
    head: string[],
    body: (string | number)[][],
  ) => {
    doc.setFontSize(12);
    doc.setTextColor(...blue);
    doc.text(title, 14, currentY);

    autoTable(doc, {
      startY: currentY + 4,
      head: [head],
      body,
      theme: 'grid',
      headStyles: {
        fillColor: [...blue],
        textColor: 255,
        fontSize: 8,
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5,
      },
      margin: { left: 14, right: 14 },
    });

    currentY = (doc as any).lastAutoTable.finalY + 12;
  };

  // Summary
  addSection('Summary', ['Metric', 'Value'], [
    ['Total incidents', data.summary.totalIncidents],
    ['Critical incidents', data.summary.criticalIncidents],
    ['Resolved incidents', data.summary.resolvedIncidents],
    ['Active incidents', data.summary.activeIncidents],
  ]);

    // Incident trends
    //   addSection(
    //     'Incident Trends',
    //     ['Date', 'Total incidents'],
    //     data.trends.map((item) => [item.date, item.total]),
    //   );

    // Incident trends summary
    const totalTrendIncidents = data.trends.reduce(
    (sum, item) => sum + item.total,
    0,
    );

    const activeTrendDays = data.trends.filter(
    (item) => item.total > 0,
    ).length;

    const peakDay = data.trends.reduce(
    (peak, item) => item.total > peak.total ? item : peak,
    { date: 'N/A', total: 0 },
    );

    addSection('Incident Trends Summary', ['Metric', 'Value'], [
    ['Total reporting days', data.trends.length],
    ['Days with incidents', activeTrendDays],
    ['Days without incidents', data.trends.length - activeTrendDays],
    ['Total incidents', totalTrendIncidents],
    ['Peak incident day', peakDay.date],
    ['Incidents on peak day', peakDay.total],
    ]);

  // Incident type distribution
  addSection(
    'Incident Type Distribution',
    ['Incident type', 'Total'],
    data.typeDistribution.map((item) => [item.type, item.total]),
  );

  // Priority distribution
  addSection(
    'Priority Distribution',
    ['Priority', 'Total'],
    data.priorityDistribution.map((item) => [item.priority, item.total]),
  );

  // Status distribution
  addSection(
    'Status Distribution',
    ['Status', 'Total'],
    data.statusDistribution.map((item) => [item.status, item.total]),
  );

  // Response performance
  addSection('Response Performance', ['Metric', 'Value'], [
    ['Total dispatched', data.responsePerformance.totalDispatched],
    ['Total resolved', data.responsePerformance.totalResolved],
    [
      'Average response time (minutes)',
      data.responsePerformance.averageResponseMinutes ?? 'N/A',
    ],
    [
      'Average resolution time (minutes)',
      data.responsePerformance.averageResolutionMinutes ?? 'N/A',
    ],
  ]);

  // SLA performance
  addSection('SLA Performance', ['Metric', 'Value'], [
    ['SLA met', data.slaPerformance.slaMet],
    ['SLA breached', data.slaPerformance.slaBreached],
    ['Pending dispatch', data.slaPerformance.pendingDispatch],
    ['Overdue pending', data.slaPerformance.overduePending],
    [
      'Compliance rate',
      data.slaPerformance.complianceRate === null
        ? 'N/A'
        : `${data.slaPerformance.complianceRate}%`,
    ],
  ]);

  // SLA performance by priority
  addSection(
    'SLA Performance by Priority',
    [
      'Priority',
      'Target (min)',
      'SLA met',
      'SLA breached',
      'Pending',
      'Overdue',
      'Compliance',
    ],
    data.slaPerformanceByPriority.map((item) => [
      item.priority,
      item.targetMinutes,
      item.slaMet,
      item.slaBreached,
      item.pendingDispatch,
      item.overduePending,
      item.complianceRate === null
        ? 'N/A'
        : `${item.complianceRate}%`,
    ]),
  );

  // Page numbers
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `CrisisFlow | Page ${page} of ${pageCount}`,
      14,
      doc.internal.pageSize.height - 8,
    );
  }

  doc.save(`crisisflow-reports-last-${period}-days.pdf`);
};
