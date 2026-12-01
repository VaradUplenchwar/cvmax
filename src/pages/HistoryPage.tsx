import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit2,
  GitCompare,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SavedAnalysisRecord } from '../types';

interface HistoryPageProps {
  records: SavedAnalysisRecord[];
  onOpen: (record: SavedAnalysisRecord) => void;
  onRename: (id: string, nextName: string) => void;
  onDelete: (id: string) => void;
  onStartNew: () => void;
}

export function HistoryPage({
  records,
  onOpen,
  onRename,
  onDelete,
  onStartNew,
}: HistoryPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    if (records.length < 2) {
      setCompareIds([]);
      return;
    }
    const validIds = new Set(records.map((r) => r.id));
    setCompareIds((prev) => prev.filter((id) => validIds.has(id)));
  }, [records]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedRecords = records.filter((r) => compareIds.includes(r.id));

  const startEditing = (record: SavedAnalysisRecord) => {
    setEditingId(record.id);
    setDraftName(record.name);
  };

  const commitRename = (id: string) => {
    if (draftName.trim()) {
      onRename(id, draftName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            Saved Job Analyses &amp; Comparison
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Revisit previous analyses, rename or delete entries, or select 2–4 jobs to compare
            side-by-side.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Analysis</span>
        </button>
      </div>

      {/* Comparison Matrix */}
      {comparedRecords.length >= 2 && (
        <section className="rounded-xl border border-indigo-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-gray-900">
                Side-by-Side Comparison ({comparedRecords.length} jobs)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-gray-500 hover:text-gray-800"
            >
              Clear selection
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-4 font-medium">Metric</th>
                  {comparedRecords.map((rec) => (
                    <th key={rec.id} className="py-2 px-3 font-semibold text-gray-900 min-w-[170px]">
                      {rec.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-2.5 pr-4 text-gray-500">Match Score</td>
                  {comparedRecords.map((rec) => (
                    <td key={rec.id} className="py-2.5 px-3 font-semibold text-gray-900 tabular-nums">
                      {rec.result.matchScore}% ({rec.result.scoreCategory})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-gray-500">Required Coverage</td>
                  {comparedRecords.map((rec) => (
                    <td key={rec.id} className="py-2.5 px-3 tabular-nums text-gray-700">
                      {rec.result.coverage.required.percentage}% (
                      {rec.result.coverage.required.matched}/{rec.result.coverage.required.total})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-gray-500">Recommendation</td>
                  {comparedRecords.map((rec) => (
                    <td key={rec.id} className="py-2.5 px-3 font-medium text-gray-800">
                      {rec.result.shouldApply.classification}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-gray-500">Resume Used</td>
                  {comparedRecords.map((rec) => (
                    <td key={rec.id} className="py-2.5 px-3 text-gray-600">
                      {rec.result.resumeSummary.fileName}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-gray-500">Top Missing Gaps</td>
                  {comparedRecords.map((rec) => (
                    <td key={rec.id} className="py-2.5 px-3 text-gray-600">
                      {rec.result.missingRequirements.length === 0
                        ? 'None'
                        : rec.result.missingRequirements
                            .slice(0, 3)
                            .map((m) => m.requirement.label)
                            .join(', ')}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Saved List */}
      {records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-gray-800">No saved analyses yet</p>
          <p className="mt-1 text-xs text-gray-500">
            Run an analysis to automatically save it to local browser storage.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {records.map((record) => {
            const isSelectedForCompare = compareIds.includes(record.id);
            const isEditing = editingId === record.id;

            return (
              <div
                key={record.id}
                className={`rounded-xl border bg-white p-4 transition-colors ${
                  isSelectedForCompare ? 'border-indigo-300 bg-indigo-50/20' : 'border-gray-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-2 max-w-md">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(record.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          aria-label="Rename analysis"
                          className="w-full rounded-md border border-indigo-400 px-2.5 py-1 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(record.id)}
                          aria-label="Save name"
                          className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpen(record)}
                          className="text-sm font-semibold text-gray-900 hover:text-indigo-700 text-left"
                        >
                          {record.name}
                        </button>
                        {record.result.isSample && (
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                            Sample
                          </span>
                        )}
                        <span className="rounded border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-700 tabular-nums">
                          {record.result.matchScore}% match
                        </span>
                      </div>
                    )}

                    <p className="mt-1 text-xs text-gray-500">
                      Resume: {record.result.resumeSummary.fileName} ·{' '}
                      {new Date(record.createdAt).toLocaleString()} ·{' '}
                      {record.result.matchedRequirements.length} matched,{' '}
                      {record.result.missingRequirements.length} missing
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCompare(record.id)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isSelectedForCompare
                          ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <GitCompare className="h-3.5 w-3.5" />
                      <span>{isSelectedForCompare ? 'Comparing' : 'Compare'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditing(record)}
                      aria-label={`Rename ${record.name}`}
                      className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(record.id)}
                      aria-label={`Delete ${record.name}`}
                      className="rounded-md p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpen(record)}
                      className="inline-flex items-center gap-1 rounded-md bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
