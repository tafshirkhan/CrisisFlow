
import { useState, useEffect } from 'react';
import axios from 'axios';

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Users,
} from 'lucide-react';

import type {
  ResponderAssignmentsResponse,
  ResponderIncident,
} from '../types/responderWorkload.types';

import { updateIncidentStatus } from '../../incidents/api/incidentApi';
import {
  submitResolutionReport,
} from '../api/responderAssignmentsApi';

import type {
  ResolutionOutcome,
  SubmitResolutionReportRequest,
} from '../types/resolutionReport.types';

interface MyActiveAssignmentsProps {
  data: ResponderAssignmentsResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  targetReference?: string | null;
}

function getPriorityStyles(priority: string) {
  switch (priority.toUpperCase()) {
    case 'CRITICAL':
      return 'bg-red-100 text-red-800';
    case 'HIGH':
      return 'bg-orange-100 text-orange-800';
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800';
    case 'LOW':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat('en-IE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
}

function IncidentDetails({
  incident,
}: {
  incident: ResponderIncident;
}) {
  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${getPriorityStyles(
            incident.priority,
          )}`}
        >
          {incident.priority}
        </span>

        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
          {incident.status.replaceAll('_', ' ')}
        </span>
      </div>

      <h4 className="mt-3 text-base font-bold text-slate-900">
        {incident.type.replaceAll('_', ' ')}
      </h4>

      <p className="mt-1 text-sm leading-6 text-slate-600">
        {incident.description}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <MapPin size={17} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            {incident.address || 'Location unavailable'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Users size={17} className="shrink-0 text-slate-400" />
          <span>
            {incident.people_affected} people affected
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Reported: {formatDate(incident.created_at)}
      </p>
    </div>
  );
}

export default function MyActiveAssignments({
  data,
  loading,
  error,
  refetch,
  targetReference,
}: MyActiveAssignmentsProps) {
  const [expandedAssignmentId, setExpandedAssignmentId] = useState<string | null>(null);

  const [resolvingAssignmentId, setResolvingAssignmentId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [resolutionFormAssignmentId, setResolutionFormAssignmentId] = useState<string | null>(null);

  const [resolutionOutcome, setResolutionOutcome] = useState<ResolutionOutcome>('RESOLVED');

  const [resolutionSummary, setResolutionSummary] = useState('');

  const [peopleAssisted, setPeopleAssisted] = useState('0');

  const [additionalNotes, setAdditionalNotes] = useState('');

  useEffect(() => {
    if (!targetReference || !data) return;

    const matchingAssignment = data.assignments.find(
        (assignment) =>
        assignment.incident?.reference_number === targetReference,
    );

    if (matchingAssignment) {
        setExpandedAssignmentId(matchingAssignment.id);
    }
  }, [targetReference, data]);

 
  const handleSubmitResolutionReport = async (
  assignmentId: string,
  incidentId: string,
) => {
  if (resolutionSummary.trim().length < 10) {
    setFeedback({
      type: 'error',
      message: 'Please provide a summary of at least 10 characters.',
    });
    return;
  }

  const report: SubmitResolutionReportRequest = {
    outcome: resolutionOutcome,
    summary: resolutionSummary.trim(),
    peopleAssisted: Number(peopleAssisted),
    additionalNotes: additionalNotes.trim() || undefined,
  };

  let reportSaved = false;

  try {
    setResolvingAssignmentId(assignmentId);
    setFeedback(null);

    await submitResolutionReport(assignmentId, report);
    reportSaved = true;

    if (resolutionOutcome === 'RESOLVED') {
      await updateIncidentStatus(incidentId, 'RESOLVED');

      setFeedback({
        type: 'success',
        message: 'Resolution report submitted. Incident resolved and assignment completed.',
      });
    } else {
      setFeedback({
        type: 'success',
        message:
          'Resolution report submitted. Dispatcher follow-up is required because the incident was not fully resolved.',
      });
    }

    setResolutionFormAssignmentId(null);
    setResolutionSummary('');
    setPeopleAssisted('0');
    setAdditionalNotes('');
    setResolutionOutcome('RESOLVED');

    await refetch();
  } catch (err) {
    console.error('Failed to submit resolution report:', err);

    const message = axios.isAxiosError(err)
      ? err.response?.data?.message ?? err.message
      : err instanceof Error
        ? err.message
        : 'Unable to submit resolution report.';

    setFeedback({
      type: 'error',
      message: reportSaved
        ? `Your report was saved, but the incident could not be marked as resolved. Please contact the dispatcher. Details: ${message}`
        : message,
    });

    if (reportSaved) {
      await refetch();
    }
  } finally {
    setResolvingAssignmentId(null);
  }
};

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-slate-500">
          <RefreshCw size={18} className="animate-spin" />
          <span className="text-sm">
            Loading your active assignments...
          </span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5 text-red-600" />

          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">
              Unable to load assignments
            </h3>

            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const assignments = data?.assignments ?? [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            My Active Assignments
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Incidents currently assigned to you.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
            {data?.count ?? 0} Active
          </span>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={loading}
            aria-label="Refresh assignments"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`mt-4 flex items-start gap-2 rounded-lg p-3 text-sm ${
            feedback.type === 'success'
              ? 'border border-green-200 bg-green-50 text-green-800'
              : 'border border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={18} className="shrink-0" />
          ) : (
            <AlertCircle size={18} className="shrink-0" />
          )}

          {feedback.message}
        </div>
      )}

      {assignments.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
          <AlertCircle
            size={28}
            className="mx-auto text-slate-400"
          />

          <h4 className="mt-3 font-semibold text-slate-800">
            No active assignments
          </h4>

          <p className="mt-1 text-sm text-slate-500">
            You currently have no incidents assigned to you.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {assignments.map((assignment) => {
            const incident = assignment.incident;

            const isExpanded =
              expandedAssignmentId === assignment.id;

            const isResolving =
              resolvingAssignmentId === assignment.id;

            const canResolve =
              incident?.status === 'DISPATCHED' &&
              assignment.status === 'ACTIVE';

            return (
              <article
                key={assignment.id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <p className="text-sm font-bold text-blue-700">
                    {incident?.reference_number ??
                      assignment.incident_id}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={15} />

                    <span>
                      Assigned: {formatDate(assignment.assigned_at)}
                    </span>
                  </div>
                </div>

                {incident ? (
                  <>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getPriorityStyles(
                          incident.priority,
                        )}`}
                      >
                        {incident.priority}
                      </span>

                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                        {incident.status.replaceAll('_', ' ')}
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {assignment.status}
                      </span>
                    </div>

                    <h4 className="mt-3 font-bold text-slate-900">
                      {incident.type.replaceAll('_', ' ')}
                    </h4>

                    <p className="mt-1 text-sm text-slate-600">
                      {incident.description}
                    </p>

                    {isExpanded && (
                      <IncidentDetails incident={incident} />
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAssignmentId(
                            isExpanded ? null : assignment.id,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Eye size={16} />

                        {isExpanded ? 'Hide details' : 'View details'}

                        {isExpanded ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>

                      {canResolve && (
                            <button
                                type="button"
                                onClick={() => {
                                setResolutionFormAssignmentId(
                                    resolutionFormAssignmentId === assignment.id
                                    ? null
                                    : assignment.id,
                                );
                                }}
                                disabled={resolvingAssignmentId !== null}
                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <CheckCircle2 size={16} />
                                {resolutionFormAssignmentId === assignment.id
                                ? 'Cancel resolution'
                                : 'Submit resolution report'}
                            </button>
                      )}
                    </div>

                    {resolutionFormAssignmentId === assignment.id && (
                        <form
                            onSubmit={(event) => {
                            event.preventDefault();
                            void handleSubmitResolutionReport(
                                assignment.id,
                                assignment.incident_id,
                            );
                            }}
                            className="mt-5 space-y-4 rounded-xl border border-green-200 bg-green-50/50 p-4"
                        >
                            <h4 className="font-bold text-slate-900">
                            Incident Resolution Report
                            </h4>

                            <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                Resolution outcome
                            </label>

                            <select
                                value={resolutionOutcome}
                                onChange={(event) =>
                                setResolutionOutcome(
                                    event.target.value as ResolutionOutcome,
                                )
                                }
                                disabled={isResolving}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            >
                                <option value="RESOLVED">Resolved</option>
                                <option value="PARTIALLY_RESOLVED">Partially resolved</option>
                                <option value="UNABLE_TO_RESOLVE">Unable to resolve</option>
                            </select>
                            </div>

                            <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                Resolution summary *
                            </label>

                            <textarea
                                value={resolutionSummary}
                                onChange={(event) =>
                                setResolutionSummary(event.target.value)
                                }
                                required
                                minLength={10}
                                maxLength={2000}
                                rows={4}
                                placeholder="Describe the actions taken and the outcome..."
                                disabled={isResolving}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            />

                            <p className="mt-1 text-xs text-slate-500">
                                Minimum 10 characters, maximum 2000.
                            </p>
                            </div>

                            <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                Number of people assisted
                            </label>

                            <input
                                type="number"
                                min={0}
                                max={10000}
                                step={1}
                                value={peopleAssisted}
                                onChange={(event) =>
                                setPeopleAssisted(event.target.value)
                                }
                                required
                                disabled={isResolving}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            />
                            </div>

                            <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-700">
                                Additional notes
                            </label>

                            <textarea
                                value={additionalNotes}
                                onChange={(event) =>
                                setAdditionalNotes(event.target.value)
                                }
                                maxLength={3000}
                                rows={3}
                                placeholder="Any additional information (optional)..."
                                disabled={isResolving}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                            />
                            </div>

                            <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={
                                isResolving ||
                                resolutionSummary.trim().length < 10 ||
                                !Number.isInteger(Number(peopleAssisted)) ||
                                Number(peopleAssisted) < 0 ||
                                Number(peopleAssisted) > 10000
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isResolving ? (
                                <>
                                    <LoaderCircle size={16} className="animate-spin" />
                                    Submitting report...
                                </>
                                ) : (
                                <>
                                    <CheckCircle2 size={16} />
                                    Submit report
                                </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => setResolutionFormAssignmentId(null)}
                                disabled={isResolving}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white disabled:opacity-60"
                            >
                                Cancel
                            </button>
                            </div>
                        </form>
                    )}


                  </>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Incident details are currently unavailable.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
