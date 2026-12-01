import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  XCircle,
} from 'lucide-react';
import { AnalysisResult, EvidenceStrength, MatchResult } from '../../types';

const EVIDENCE_BADGE: Record<
  EvidenceStrength,
  { label: string; classes: string }
> = {
  strongly_demonstrated: {
    label: 'Strongly Demonstrated',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  demonstrated: {
    label: 'Demonstrated',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  mentioned: {
    label: 'Mentioned Only',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  none: {
    label: 'Missing',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

function PriorityPill({ priority }: { priority: MatchResult['requirement']['priority'] }) {
  const styles =
    priority === 'required'
      ? 'bg-gray-900 text-white'
      : priority === 'preferred'
        ? 'bg-gray-100 text-gray-700 border border-gray-200'
        : 'bg-gray-50 text-gray-500 border border-gray-200';
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${styles}`}>
      {priority}
    </span>
  );
}

function RequirementRow({ item }: { item: MatchResult }) {
  const [expanded, setExpanded] = useState(false);
  const evidenceBadge = EVIDENCE_BADGE[item.evidence.strength];

  return (
    <div className="rounded-lg border border-gray-200 bg-white transition-colors hover:border-gray-300">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-900">
              {item.requirement.label}
            </span>
            <PriorityPill priority={item.requirement.priority} />
            <span className="text-[11px] text-gray-400 tabular-nums">
              Weight {item.requirement.weight}
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-600 line-clamp-2">
            {item.status === 'partial'
              ? item.partialReason
              : item.status === 'missing'
                ? item.whyItMatters
                : item.evidence.explanation}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-0.5">
          {item.status === 'matched' && (
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${evidenceBadge.classes}`}
            >
              {evidenceBadge.label}
            </span>
          )}
          {item.status === 'partial' && (
            <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              Partial (45%)
            </span>
          )}
          {item.status === 'missing' && (
            <span className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
              Not Found
            </span>
          )}
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-gray-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50/70 px-4 py-3 text-xs text-gray-600 space-y-2 rounded-b-lg">
          <div>
            <span className="font-medium text-gray-800">Why weighted {item.requirement.weight}: </span>
            {item.requirement.importanceReason}
          </div>
          <div>
            <span className="font-medium text-gray-800">JD Context: </span>
            <span className="italic text-gray-600">“{item.requirement.rawText}”</span>
          </div>
          {item.evidence.snippets.length > 0 && (
            <div>
              <span className="font-medium text-gray-800">
                Found in resume ({item.evidence.sectionHints.join(', ') || 'Text'}):
              </span>
              <ul className="mt-1 space-y-1 list-disc pl-4 text-gray-700">
                {item.evidence.snippets.map((snippet, idx) => (
                  <li key={idx}>{snippet}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function RequirementBreakdown({ result }: { result: AnalysisResult }) {
  const [activeTab, setActiveTab] = useState<'all' | 'matched' | 'partial' | 'missing'>('all');

  const tabs = [
    { id: 'all' as const, label: 'All', count: result.matches.length },
    { id: 'matched' as const, label: 'Matched', count: result.matchedRequirements.length },
    { id: 'partial' as const, label: 'Partial', count: result.partialRequirements.length },
    { id: 'missing' as const, label: 'Missing', count: result.missingRequirements.length },
  ];

  const showMatched = activeTab === 'all' || activeTab === 'matched';
  const showPartial = activeTab === 'all' || activeTab === 'partial';
  const showMissing = activeTab === 'all' || activeTab === 'missing';

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Requirement Breakdown</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Click any requirement to inspect its JD context, weight reasoning, and resume evidence.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-6">
        {showMatched && (
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Matched Requirements ({result.matchedRequirements.length})
              </h3>
            </div>
            {result.matchedRequirements.length === 0 ? (
              <p className="text-xs text-gray-500 rounded-lg border border-dashed border-gray-200 p-4">
                No exact or canonical requirement matches detected yet.
              </p>
            ) : (
              <div className="space-y-2">
                {result.matchedRequirements.map((item) => (
                  <RequirementRow key={item.requirement.id} item={item} />
                ))}
              </div>
            )}
          </div>
        )}

        {showPartial && result.partialRequirements.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Partially Matched ({result.partialRequirements.length})
              </h3>
            </div>
            <div className="space-y-2">
              {result.partialRequirements.map((item) => (
                <RequirementRow key={item.requirement.id} item={item} />
              ))}
            </div>
          </div>
        )}

        {showMissing && (
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <XCircle className="h-4 w-4 text-rose-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Missing Requirements ({result.missingRequirements.length})
              </h3>
            </div>
            {result.missingRequirements.length === 0 ? (
              <p className="text-xs text-emerald-700 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                No missing requirements detected from the extracted JD items.
              </p>
            ) : (
              <div className="space-y-2">
                {result.missingRequirements.map((item) => (
                  <RequirementRow key={item.requirement.id} item={item} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
