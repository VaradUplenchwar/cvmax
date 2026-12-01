import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnalysisResult } from '../../types';

export function CoverageCharts({ result }: { result: AnalysisResult }) {
  const { coverage, matches } = result;

  const coverageData = [
    {
      name: 'Required',
      percentage: coverage.required.percentage,
      detail: `${coverage.required.matched} matched, ${coverage.required.partial} partial of ${coverage.required.total}`,
      total: coverage.required.total,
    },
    {
      name: 'Preferred',
      percentage: coverage.preferred.percentage,
      detail: `${coverage.preferred.matched} matched, ${coverage.preferred.partial} partial of ${coverage.preferred.total}`,
      total: coverage.preferred.total,
    },
    {
      name: 'Technical',
      percentage: coverage.technical.percentage,
      detail: `${coverage.technical.matched} matched, ${coverage.technical.partial} partial of ${coverage.technical.total}`,
      total: coverage.technical.total,
    },
    {
      name: 'Exp / Edu',
      percentage: coverage.experienceEducation.percentage,
      detail: `${coverage.experienceEducation.matched} matched, ${coverage.experienceEducation.partial} partial of ${coverage.experienceEducation.total}`,
      total: coverage.experienceEducation.total,
    },
  ].filter((item) => item.total > 0);

  const evidenceCounts = [
    {
      name: 'Strongly Demonstrated',
      count: matches.filter(
        (m) => m.status === 'matched' && m.evidence.strength === 'strongly_demonstrated',
      ).length,
      color: '#059669',
    },
    {
      name: 'Demonstrated',
      count: matches.filter(
        (m) => m.status === 'matched' && m.evidence.strength === 'demonstrated',
      ).length,
      color: '#4F46E5',
    },
    {
      name: 'Mentioned Only',
      count: matches.filter(
        (m) => m.status === 'matched' && m.evidence.strength === 'mentioned',
      ).length,
      color: '#6366F1',
    },
    {
      name: 'Partial',
      count: matches.filter((m) => m.status === 'partial').length,
      color: '#D97706',
    },
    {
      name: 'Missing',
      count: matches.filter((m) => m.status === 'missing').length,
      color: '#E11D48',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-baseline justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Requirement Coverage Breakdown</h3>
          <span className="text-xs text-gray-400">Weighted % by group</span>
        </div>

        {coverageData.length === 0 ? (
          <p className="text-xs text-gray-500 py-8 text-center">
            No categorized requirements extracted.
          </p>
        ) : (
          <div className="space-y-3.5">
            {coverageData.map((row) => (
              <div key={row.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-gray-800">{row.name}</span>
                  <span className="text-gray-500 tabular-nums">
                    <span className="font-semibold text-gray-900">{row.percentage}%</span> ·{' '}
                    {row.detail}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${row.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-900">Evidence Strength Distribution</h3>
          <span className="text-xs text-gray-400">Requirements count</span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={evidenceCounts}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={132}
                tick={{ fontSize: 11, fill: '#374151' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#F9FAFB' }}
                contentStyle={{
                  fontSize: '12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                }}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={16}>
                {evidenceCounts.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
