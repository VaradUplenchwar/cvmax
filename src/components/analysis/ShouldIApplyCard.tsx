import { Compass, Info } from 'lucide-react';
import { AnalysisResult, ApplyClassification } from '../../types';

const BADGE_STYLES: Record<ApplyClassification, string> = {
  'Strong match': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Good match': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Stretch opportunity': 'bg-amber-50 text-amber-800 border-amber-200',
  'Low alignment': 'bg-rose-50 text-rose-800 border-rose-200',
};

export function ShouldIApplyCard({ result }: { result: AnalysisResult }) {
  const { shouldApply } = result;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-gray-900">Should I Apply?</h2>
        </div>
        <span
          className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${BADGE_STYLES[shouldApply.classification]}`}
        >
          {shouldApply.classification}
        </span>
      </div>

      <p className="mt-3 text-sm font-medium text-gray-900">{shouldApply.summary}</p>
      <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{shouldApply.rationale}</p>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
        <Info className="h-3.5 w-3.5 text-gray-400 shrink-0 mt-0.5" />
        <span>{shouldApply.encouragement}</span>
      </div>
    </section>
  );
}
