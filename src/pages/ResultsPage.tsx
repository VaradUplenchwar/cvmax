import {
  ArrowLeft,
  Calendar,
  FileText,
  GitCompare,
  HelpCircle,
  Info,
  MapPin,
} from 'lucide-react';
import { AnalysisResult } from '../types';
import { ImprovementCenter } from '../components/analysis/ImprovementCenter';
import { RequirementBreakdown } from '../components/analysis/RequirementBreakdown';
import { ResumeQualityCard } from '../components/analysis/ResumeQualityCard';
import { ShouldIApplyCard } from '../components/analysis/ShouldIApplyCard';
import { SkillGapRoadmap } from '../components/analysis/SkillGapRoadmap';
import { CoverageCharts } from '../components/charts/CoverageCharts';
import { ScoreRing } from '../components/ui/ScoreRing';

interface ResultsPageProps {
  result: AnalysisResult;
  onEditInputs: () => void;
  onOpenCompare: () => void;
  onOpenMethodology: () => void;
  onToast: (message: string) => void;
}

export function ResultsPage({
  result,
  onEditInputs,
  onOpenCompare,
  onOpenMethodology,
  onToast,
}: ResultsPageProps) {
  const categoryBadgeColor =
    result.matchScore >= 70
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : result.matchScore >= 55
        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
        : result.matchScore >= 40
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : 'bg-rose-50 text-rose-800 border-rose-200';

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-gray-900">
                {result.job.title}
              </h1>
              {result.isSample && (
                <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                  Sample Analysis (Live Engine Output)
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
              {result.job.company && (
                <span className="font-medium text-gray-700">{result.job.company}</span>
              )}
              {result.job.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  {result.job.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                {new Date(result.createdAt).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5 text-gray-400" />
                {result.resumeSummary.fileName}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditInputs}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit &amp; Re-run</span>
            </button>
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <GitCompare className="h-3.5 w-3.5" />
              <span>Compare Jobs</span>
            </button>
          </div>
        </div>

        {/* Main Score + Should I Apply Row */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5 border-t border-gray-100 pt-6">
          <div className="lg:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <ScoreRing score={result.matchScore} size={130} label="Alignment" />

            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${categoryBadgeColor}`}
                >
                  {result.scoreCategory}
                </span>
                <span className="text-xs text-gray-500 tabular-nums">
                  Weighted points: {result.earnedWeight} / {result.totalWeight}
                </span>
                <button
                  type="button"
                  onClick={onOpenMethodology}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Why this score?</span>
                </button>
              </div>

              <p className="text-sm text-gray-700 leading-relaxed">{result.scoreInterpretation}</p>

              <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50/80 px-3 py-2 text-xs text-gray-600">
                <Info className="h-3.5 w-3.5 text-gray-400 shrink-0 mt-0.5" />
                <span>
                  Vitaegrid estimates requirement alignment based on the information present in your
                  resume. It cannot predict hiring decisions.
                </span>
              </div>
            </div>
          </div>

          <ShouldIApplyCard result={result} />
        </div>
      </section>

      {/* Visual Breakdown */}
      <CoverageCharts result={result} />

      {/* Requirement Breakdown */}
      <RequirementBreakdown result={result} />

      {/* Improvement Center */}
      <ImprovementCenter result={result} onCopied={onToast} />

      {/* Skill Gap Roadmap */}
      <SkillGapRoadmap result={result} />

      {/* Separate Resume Quality Analysis */}
      <ResumeQualityCard report={result.resumeQuality} />
    </div>
  );
}
