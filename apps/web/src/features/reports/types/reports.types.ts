
export type ReportsDateFilter = {
  startDate: string;
  endDate: string;
};

export type ReportsAnalytics = {
  summary: {
    totalIncidents: number;
    criticalIncidents: number;
    resolvedIncidents: number;
    activeIncidents: number;
  };

  trends: {
    date: string;
    total: number;
  }[];

  typeDistribution: {
    type: string;
    total: number;
  }[];

  priorityDistribution: {
    priority: string;
    total: number;
  }[];

  statusDistribution: {
    status: string;
    total: number;
  }[];

  responsePerformance: {
    totalDispatched: number;
    totalResolved: number;
    averageResponseMinutes: number | null;
    averageResolutionMinutes: number | null;
  };

  slaPerformance: {
    slaMet: number;
    slaBreached: number;
    pendingDispatch: number;
    overduePending: number;
    complianceRate: number | null;
  };

  slaPerformanceByPriority: {
    priority: string;
    targetMinutes: number;
    slaMet: number;
    slaBreached: number;
    pendingDispatch: number;
    overduePending: number;
    complianceRate: number | null;
  }[];
};

export type ReportsAnalyticsResponse = {
  message: string;
  data: ReportsAnalytics;
};
