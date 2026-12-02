import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  FileText,
  Lightbulb,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Resume, SavedAnalysisRecord } from '../types';
import { countWords } from '../engine/preprocessing';
import { findSkillOccurrencesInText } from '../engine/extraction';

interface DashboardPageProps {
  activeResume: Resume | null;
  savedAnalyses: SavedAnalysisRecord[];
  onStartNewAnalysis: () => void;
  onExploreSample: () => void;
  onOpenAnalysis: (record: SavedAnalysisRecord) => void;
  onViewHistory: () => void;
}

export function DashboardPage({
  activeResume,
  savedAnalyses,
  onStartNewAnalysis,
  onExploreSample,
  onOpenAnalysis,
  onViewHistory,
}: DashboardPageProps) {
  const resumeSkills = activeResume
    ? findSkillOccurrencesInText(activeResume.rawText).slice(0, 10)
    : [];

  const nonSampleAnalyses = savedAnalyses.filter((a) => !a.result.isSample);
  const readinessSource = nonSampleAnalyses.length > 0 ? nonSampleAnalyses : savedAnalyses;

  const avgScore =
    readinessSource.length > 0
      ? Math.round(
          readinessSource.reduce((sum, item) => sum + item.result.matchScore, 0) /
            readinessSource.length,
        )
      : null;

  const topAnalysis =
    readinessSource.length > 0
      ? [...readinessSource].sort((a, b) => b.result.matchScore - a.result.matchScore)[0]
      : null;

  // Find recurring missing skills across saved analyses
  const missingCounts = new Map<string, number>();
  for (const item of readinessSource) {
    for (const m of item.result.missingRequirements) {
      missingCounts.set(m.requirement.label, (missingCounts.get(m.requirement.label) ?? 0) + 1);
    }
  }
  const recurringGaps = Array.from(missingCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const quickTips = [
    {
      title: 'Demonstrate, don’t just list',
      body: 'Skills backed by project or internship bullets carry stronger evidence than keywords sitting only in a Skills header.',
    },
    {
      title: 'Name the exact tools you used',
      body: 'If you built REST endpoints in Express or FastAPI, explicitly state "REST API" where accurate rather than leaving it implied.',
    },
    {
      title: 'Keep numbers honest',
      body: 'Never pad bullets with invented percentages. Concrete scope (users, pages, modules, tests) works just as well.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/70 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
            <Compass className="h-3 w-3" />
            <span>Your personal job application analyzer</span>
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">
            Vitaegrid
          </h1>
          <p className="mt-1 text-lg sm:text-xl font-medium text-gray-700">
            Self-help for landing your job.
          </p>
          <p className="mt-3 text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl">
            Understand your fit. Identify your gaps. Improve your resume. Apply with confidence.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartNewAnalysis}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
            >
              <span>Analyze a Job</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onExploreSample}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            >
              <Play className="h-3.5 w-3.5 text-indigo-600" />
              <span>Explore Sample Analysis</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 columns */}
        <div className="lg:col-span-2 space-y-5">
          {/* Start a new analysis */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Start a new analysis</h2>
              <p className="mt-1 text-xs text-gray-500">
                Compare your resume against any job description locally—no account or API key
                needed.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartNewAnalysis}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 shrink-0 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Job Check</span>
            </button>
          </section>

          {/* Application Readiness Overview */}
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-semibold text-gray-900">
                  Application Readiness Overview
                </h2>
              </div>
              {readinessSource.length > 0 && (
                <span className="text-[11px] text-gray-400">
                  Based on {readinessSource.length} saved analys
                  {readinessSource.length === 1 ? 'is' : 'es'}
                </span>
              )}
            </div>

            {readinessSource.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-xs font-medium text-gray-700">
                  No analyses recorded yet
                </p>
                <p className="mt-1 text-xs text-gray-500 max-w-md mx-auto">
                  Once you run an analysis (or try the sample demo), your real alignment scores,
                  strongest role match, and recurring skill gaps will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3.5">
                  <div className="text-[11px] text-gray-500">Average Alignment</div>
                  <div className="mt-1 text-2xl font-semibold text-gray-900 tabular-nums">
                    {avgScore}%
                  </div>
                  <div className="mt-0.5 text-[11px] text-gray-500">
                    Across {readinessSource.length} role{readinessSource.length === 1 ? '' : 's'}
                  </div>
                </div>

                <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3.5">
                  <div className="text-[11px] text-gray-500">Strongest Match</div>
                  <div className="mt-1 text-sm font-semibold text-gray-900 truncate">
                    {topAnalysis?.name}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-emerald-700 tabular-nums">
                    {topAnalysis?.result.matchScore}% alignment
                  </div>
                </div>

                <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-3.5">
                  <div className="text-[11px] text-gray-500">Recurring Gaps</div>
                  {recurringGaps.length === 0 ? (
                    <div className="mt-1 text-xs text-emerald-700">None recurring</div>
                  ) : (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {recurringGaps.map(([skill]) => (
                        <span
                          key={skill}
                          className="rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[11px] text-gray-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Recent & Saved Job Analyses */}
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">Recent &amp; Saved Analyses</h2>
              {savedAnalyses.length > 0 && (
                <button
                  type="button"
                  onClick={onViewHistory}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Manage &amp; Compare →
                </button>
              )}
            </div>

            {savedAnalyses.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-xs text-gray-500">
                  Saved job analyses will appear here so you can revisit them or compare multiple
                  roles against your resume.
                </p>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-gray-100">
                {savedAnalyses.slice(0, 5).map((record) => (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => onOpenAnalysis(record)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-gray-50/80 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-gray-900">
                          {record.name}
                        </span>
                        {record.result.isSample && (
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                            Sample
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500 truncate">
                        {record.result.resumeSummary.fileName} ·{' '}
                        {new Date(record.createdAt).toLocaleDateString()} ·{' '}
                        {record.result.shouldApply.classification}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-semibold text-gray-900 tabular-nums">
                        {record.result.matchScore}%
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-gray-400" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Resume Profile */}
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <FileText className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-gray-900">Resume Profile</h2>
            </div>

            {!activeResume ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  No active resume loaded in this browser yet. Upload a PDF, DOCX, or TXT file—or
                  paste your resume—to inspect detected skills.
                </p>
                <button
                  type="button"
                  onClick={onStartNewAnalysis}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-100 transition-colors"
                >
                  Upload or Paste Resume
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-gray-900">
                      {activeResume.fileName}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      {countWords(activeResume.rawText)} words · {resumeSkills.length}+ skills
                      detected
                    </div>
                  </div>
                </div>

                {resumeSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {resumeSkills.map((occ) => (
                      <span
                        key={occ.skill.id}
                        className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] text-gray-700"
                      >
                        {occ.skill.canonicalName}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onStartNewAnalysis}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Edit or Replace Resume
                </button>
              </div>
            )}
          </section>

          {/* Quick Tips */}
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Lightbulb className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-gray-900">Quick Tips</h2>
            </div>

            <div className="mt-3 space-y-3">
              {quickTips.map((tip) => (
                <div key={tip.title} className="rounded-lg bg-gray-50/70 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900">
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                    <span>{tip.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600 leading-relaxed">{tip.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
