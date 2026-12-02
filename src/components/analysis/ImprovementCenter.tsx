import { Layers, Sparkles, Wand2 } from 'lucide-react';
import { AnalysisResult, RecommendationTier } from '../../types';
import { CopyButton } from '../ui/Toast';

const TIER_META: Record<
  RecommendationTier,
  { label: string; subtitle: string; badge: string }
> = {
  priority_1: {
    label: 'Priority 1 — High impact',
    subtitle: 'Clarify or close core requirements',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  priority_2: {
    label: 'Priority 2 — Medium impact',
    subtitle: 'Strengthen supporting skills & project evidence',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  priority_3: {
    label: 'Priority 3 — Resume presentation',
    subtitle: 'Structure, clarity, and action verbs',
    badge: 'bg-gray-100 text-gray-700 border-gray-200',
  },
};

export function ImprovementCenter({
  result,
  onCopied,
}: {
  result: AnalysisResult;
  onCopied: (msg: string) => void;
}) {
  const tiers: RecommendationTier[] = ['priority_1', 'priority_2', 'priority_3'];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <Wand2 className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-gray-900">Resume Improvement Center</h2>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Tailored improvements grounded strictly in your resume text and this job description.
          Vitaegrid never fabricates metrics, skills, or experience.
        </p>
      </div>

      {/* Prioritized recommendations */}
      <div className="space-y-4">
        {tiers.map((tier) => {
          const items = result.recommendations.filter((r) => r.tier === tier);
          if (items.length === 0) return null;
          const meta = TIER_META[tier];
          return (
            <div key={tier} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                >
                  {meta.label}
                </span>
                <span className="text-xs text-gray-500">{meta.subtitle}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {items.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-lg border border-gray-200 bg-gray-50/50 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-semibold text-gray-900">{rec.title}</h3>
                      <CopyButton
                        text={`${rec.title}\n${rec.detail}`}
                        onCopied={() => onCopied('Recommendation copied')}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{rec.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bullet improvements */}
      {result.bulletImprovements.length > 0 && (
        <div className="border-t border-gray-100 pt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-gray-900">
              Resume Bullet Improvements
            </h3>
          </div>
          <div className="space-y-3">
            {result.bulletImprovements.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-gray-200 bg-white p-4 space-y-2.5"
              >
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
                    Original bullet
                  </span>
                  <p className="mt-0.5 text-xs text-gray-600 line-through decoration-gray-300">
                    {item.original}
                  </p>
                </div>
                <div className="rounded-md border border-indigo-100 bg-indigo-50/40 p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                      Suggested structure
                    </span>
                    <CopyButton
                      text={item.improved}
                      label="Copy bullet"
                      onCopied={() => onCopied('Improved bullet copied')}
                    />
                  </div>
                  <p className="text-xs font-medium text-gray-900 leading-relaxed">
                    {item.improved}
                  </p>
                  <p className="mt-1.5 text-[11px] text-gray-500">{item.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tailoring recommendations */}
      {result.tailoringAdvice.length > 0 && (
        <div className="border-t border-gray-100 pt-5">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-gray-900">
              Section Tailoring Advice
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {result.tailoringAdvice.map((advice) => (
              <div
                key={advice.id}
                className="rounded-lg border border-gray-200 bg-gray-50/60 p-3.5"
              >
                <div className="text-xs font-semibold text-gray-900">{advice.section}</div>
                <p className="mt-1 text-xs text-gray-600 leading-relaxed">{advice.suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
