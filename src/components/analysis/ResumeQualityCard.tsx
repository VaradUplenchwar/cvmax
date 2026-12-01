import { AlertCircle, CheckCircle2, FileCheck2, Info } from 'lucide-react';
import { ResumeQualityReport } from '../../types';

export function ResumeQualityCard({ report }: { report: ResumeQualityReport }) {
  const badgeColor =
    report.score >= 82
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : report.score >= 65
        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
        : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-gray-900">
              Resume Quality Report (Role-Independent)
            </h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Evaluates structure, clarity, action verbs, and readability separately from job fit.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-2xl font-semibold text-gray-900 tabular-nums">
            {report.score}
            <span className="text-xs font-normal text-gray-400">/100</span>
          </span>
          <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${badgeColor}`}>
            {report.label}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3">
          <div className="text-[11px] text-gray-500">Word count</div>
          <div className="mt-0.5 text-sm font-semibold text-gray-900 tabular-nums">
            {report.wordCount}
          </div>
        </div>
        <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3">
          <div className="text-[11px] text-gray-500">Evaluated bullets</div>
          <div className="mt-0.5 text-sm font-semibold text-gray-900 tabular-nums">
            {report.bulletCount}
          </div>
        </div>
        <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3">
          <div className="text-[11px] text-gray-500">Action verb rate</div>
          <div className="mt-0.5 text-sm font-semibold text-gray-900 tabular-nums">
            {report.actionVerbRatio}%
          </div>
        </div>
        <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3">
          <div className="text-[11px] text-gray-500">Weak bullets</div>
          <div className="mt-0.5 text-sm font-semibold text-gray-900 tabular-nums">
            {report.weakBulletCount}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {report.checks.map((check) => (
          <div
            key={check.id}
            className="flex items-start gap-2.5 rounded-lg border border-gray-200/80 px-3.5 py-2.5"
          >
            {check.passed ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : check.severity === 'warning' ? (
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-xs font-medium text-gray-900">{check.label}</div>
              <div className="mt-0.5 text-xs text-gray-600 leading-snug">{check.note}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
