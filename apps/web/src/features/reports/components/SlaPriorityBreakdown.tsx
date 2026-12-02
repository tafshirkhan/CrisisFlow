import type { ReportsAnalytics } from '../types/reports.types.js';

type SlaPriorityBreakdownProps = {
  data: ReportsAnalytics['slaPerformanceByPriority'];
};

const PRIORITY_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

const SlaPriorityBreakdown = ({ data }: SlaPriorityBreakdownProps) => {
  const sortedData = PRIORITY_ORDER.map((priority) =>
    data.find((item) => item.priority === priority)
  ).filter((item) => item !== undefined);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-lg font-semibold text-gray-900">
        SLA Performance by Priority
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="px-3 py-3">Priority</th>
              <th className="px-3 py-3">Target</th>
              <th className="px-3 py-3">SLA Met</th>
              <th className="px-3 py-3">SLA Breached</th>
              <th className="px-3 py-3">Pending</th>
              <th className="px-3 py-3">Overdue</th>
              <th className="px-3 py-3">Compliance</th>
            </tr>
          </thead>

          <tbody>
            {sortedData.map((item) => (
              <tr
                key={item.priority}
                className="border-b border-gray-100 last:border-0"
              >
                <td className="px-3 py-4 font-medium text-gray-900">
                  {item.priority}
                </td>
                <td className="px-3 py-4 text-gray-600">
                  {item.targetMinutes} min
                </td>
                <td className="px-3 py-4 text-green-600">
                  {item.slaMet}
                </td>
                <td className="px-3 py-4 text-red-600">
                  {item.slaBreached}
                </td>
                <td className="px-3 py-4 text-gray-600">
                  {item.pendingDispatch}
                </td>
                <td className="px-3 py-4 text-orange-600">
                  {item.overduePending}
                </td>
                <td className="px-3 py-4 text-gray-600">
                  {item.complianceRate === null
                    ? 'N/A'
                    : `${Number(item.complianceRate).toFixed(1)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default SlaPriorityBreakdown;