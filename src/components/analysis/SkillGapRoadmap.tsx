import { BookOpen, Code2 } from 'lucide-react';
import { AnalysisResult } from '../../types';

export function SkillGapRoadmap({ result }: { result: AnalysisResult }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-gray-900">Skill Gap Roadmap</h2>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Focused on your top {result.roadmap.length || 0} missing or partial technical gaps for
          this role.
        </p>
      </div>

      {result.roadmap.length === 0 ? (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900">
          No major technical skill gaps were identified for this posting. Focus on refining project
          evidence and measurable outcomes.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {result.roadmap.map((step) => (
            <div
              key={step.skillId}
              className="rounded-lg border border-gray-200 bg-gray-50/40 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">{step.skillName}</h3>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      step.priority === 'High'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {step.priority} Priority
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-gray-600">{step.whyItMatters}</p>

                <div className="mt-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                    Recommended Learning Order
                  </div>
                  <ol className="space-y-1 text-xs text-gray-700 list-decimal pl-4">
                    {step.learningOrder.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-md border border-indigo-100 bg-indigo-50/50 px-3 py-2 text-xs text-indigo-950">
                <Code2 className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Practice project: </span>
                  <span>{step.practiceProject}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
