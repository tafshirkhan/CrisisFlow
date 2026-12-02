
import {
  CalendarDays,
  Download,
} from 'lucide-react';
import ReportsSummary from '../components/ReportsSummary';
import { useReports } from '../hooks/useReports';
import IncidentTrends from '../components/IncidentTrends';
import IncidentDistribution from '../components/IncidentDistribution';
import IncidentStatusDistribution from '../components/IncidentStatusDistribution';
import ResponsePerformance from '../components/ResponsePerformance';
import SlaPerformance from '../components/SlaPerformance';
import SlaPriorityBreakdown from '../components/SlaPriorityBreakdown';
import { exportReportsCsv } from '../utils/reportsExport';
import { exportReportsPdf } from '../utils/reportsPdfExport';

export default function ReportsPage() {
 const { data, loading, error, period, setPeriod } = useReports();

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Reports & Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor emergency incidents and operational performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!data || loading}
              onClick={() => {
                if (data) exportReportsCsv(data, period);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              <Download size={17} />
              Export CSV
            </button>
            <button
              type="button"
              disabled={!data || loading}
              onClick={() => {
                if (data) exportReportsPdf(data, period);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              <Download size={17} />
              Export PDF
            </button>
        </div>
      </div>

      {/* Date filter */}
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <CalendarDays size={19} className="text-slate-500" />

        <span className="text-sm font-medium text-slate-700">
          Reporting period
        </span>

        <select
            value={period}
            onChange={(event) =>
                setPeriod(event.target.value as '7' | '30' | '90' | '365')
            }
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 365 days</option>
        </select>
      </section>

      {/* Live summary statistics */}
        <ReportsSummary data={data}  loading={loading} />

            {error && (
            <p className="text-sm text-red-600">{error}</p>
        )}

      {/* Analytics sections */}
      <section className="grid grid-cols-1 gap-6">
        <IncidentTrends data={data?.trends ?? []} loading={loading} />

        <IncidentDistribution data={data} loading={loading} />

        <IncidentStatusDistribution data={data?.statusDistribution ?? []} loading={loading} />

        <ResponsePerformance data={data?.responsePerformance} loading={loading} />
        <SlaPerformance data={data?.slaPerformance} loading={loading} />
        {data && ( <SlaPriorityBreakdown data={data.slaPerformanceByPriority} />)}
        </section>
    </div>
  );
}
