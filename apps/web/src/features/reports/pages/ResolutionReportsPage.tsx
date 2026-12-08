
import { useMemo, useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Users,
  CheckCircle2,
  Search,
  Eye,
  RefreshCw,
  FileText,
} from 'lucide-react';

import { useResolutionReports } from '../hooks/useResolutionReports';
import type { ResolutionReport } from '../types/resolutionReports.types.js';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

export default function ResolutionReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const assignmentId = searchParams.get('assignmentId');

  const { reports, loading, error, refreshReports } = useResolutionReports();

  const [search, setSearch] = useState('');
  const [selectedOutcome, setSelectedOutcome] = useState<'ALL' | 'RESOLVED' | 'PARTIALLY_RESOLVED' | 'UNABLE_TO_RESOLVE'>('ALL');

  const [selectedReport, setSelectedReport] = useState<ResolutionReport | null>(null);

  useEffect(() => {
    if (!assignmentId || loading) return;

    const matchingReport = reports.find(
        (report) => report.assignment_id === assignmentId,
    );

    if (matchingReport) {
        setSelectedReport(matchingReport);
    } else {
        toast.error('No resolution report was found for this assignment.');
    }

    // Remove the notification parameters so refresh does not reopen the modal.
    setSearchParams(
        (current) => {
        const next = new URLSearchParams(current);
        next.delete('assignmentId');
        next.delete('reference');
        return next;
        },
        { replace: true },
    );
  }, [assignmentId, loading, reports, setSearchParams]);
  

  const stats = useMemo(() => ({
    total: reports.length,
    resolved: reports.filter(
      (report) => report.outcome === 'RESOLVED',
    ).length,
    peopleAssisted: reports.reduce(
      (total, report) => total + report.people_assisted,
      0,
    ),
  }), [reports]);

  const filteredReports = reports.filter((report) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
        report.incident_reference_number.toLowerCase().includes(searchValue) ||
        report.responder_name.toLowerCase().includes(searchValue) ||
        report.incident_type.toLowerCase().includes(searchValue) ||
        report.outcome.toLowerCase().includes(searchValue);

    const matchesOutcome =
        selectedOutcome === 'ALL' ||
        report.outcome === selectedOutcome;

    return matchesSearch && matchesOutcome;
  });

  const getOutcomeStyle = (outcome: string) => {
    switch (outcome) {
      case 'RESOLVED':
        return 'bg-green-100 text-green-700';
      case 'PARTIALLY_RESOLVED':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-red-100 text-red-700';
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Resolution Reports
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review responder reports and incident outcomes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshReports()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Reports
            </p>
            <ClipboardCheck className="text-blue-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Resolved Reports
            </p>
            <CheckCircle2 className="text-green-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {stats.resolved}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              People Assisted
            </p>
            <Users className="text-purple-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {stats.peopleAssisted}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <select value={selectedOutcome} onChange={(event) =>
                    setSelectedOutcome(event.target.value as typeof selectedOutcome) }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 sm:max-w-xs" >
                <option value="ALL">All Outcomes</option>
                <option value="RESOLVED">Resolved</option>
                <option value="PARTIALLY_RESOLVED">Partially Resolved</option>
                <option value="UNABLE_TO_RESOLVE">Unable to Resolve</option>
        </select>

          <h3 className="font-semibold text-slate-900">
            Submitted Resolution Reports
          </h3>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reports..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {error && (
          <p className="mb-4 text-sm text-red-600">{error}</p>
        )}

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading resolution reports...
          </p>
        ) : filteredReports.length === 0 ? (
          <div className="py-12 text-center">
            <FileText
              size={35}
              className="mx-auto mb-3 text-slate-300"
            />
            <p className="font-medium text-slate-700">
              No resolution reports found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Submitted reports will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="px-3 py-3">Incident</th>
                  <th className="px-3 py-3">Responder</th>
                  <th className="px-3 py-3">Outcome</th>
                  <th className="px-3 py-3">People Assisted</th>
                  <th className="px-3 py-3">Submitted</th>
                  <th className="px-3 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-3 py-4">
                      <p className="font-semibold text-slate-800">
                        {report.incident_reference_number}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {report.incident_type.replaceAll('_', ' ')}
                      </p>
                    </td>

                    <td className="px-3 py-4 font-medium text-slate-700">
                      {report.responder_name}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getOutcomeStyle(report.outcome)}`}
                      >
                        {report.outcome.replaceAll('_', ' ')}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-slate-700">
                      {report.people_assisted}
                    </td>

                    <td className="px-3 py-4 whitespace-nowrap text-slate-600">
                      {formatDate(report.submitted_at)}
                    </td>

                    <td className="px-3 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedReport(report)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Resolution Report Details
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedReport.incident_reference_number}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Responder</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedReport.responder_name}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Incident Type</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedReport.incident_type.replaceAll('_', ' ')}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Outcome</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedReport.outcome.replaceAll('_', ' ')}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">People Assisted</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedReport.people_assisted}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-700">
                Resolution Summary
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-600">
                {selectedReport.summary}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-700">
                Additional Notes
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-600">
                {selectedReport.additional_notes || 'No additional notes provided.'}
              </p>
            </div>

            <div className="mt-5 text-xs text-slate-500">
              Submitted: {formatDate(selectedReport.submitted_at)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
