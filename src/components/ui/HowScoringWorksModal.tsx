import { useEffect } from 'react';
import { Info, ShieldCheck, X } from 'lucide-react';

export function HowScoringWorksModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scoring-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h2
              id="scoring-modal-title"
              className="text-lg font-semibold text-gray-900"
            >
              How Vitaegrid Scoring Works
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Transparent, deterministic matching executed locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close methodology dialog"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm text-gray-700 leading-relaxed">
          <section>
            <h3 className="font-semibold text-gray-900">1. Weighted Requirement Formula</h3>
            <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 font-mono text-xs text-gray-800">
              Weighted Match Score = (Earned Requirement Weight / Total Requirement Weight) × 100
            </div>
            <p className="mt-2 text-gray-600">
              Requirements extracted from the job description receive heuristic weights based on
              linguistic signals:
            </p>
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-gray-600">
              <li className="rounded border border-gray-100 bg-gray-50/70 px-2.5 py-1.5">
                <span className="font-semibold text-gray-900">Weight 5:</span> Required technical skills &amp; tools
              </li>
              <li className="rounded border border-gray-100 bg-gray-50/70 px-2.5 py-1.5">
                <span className="font-semibold text-gray-900">Weight 4:</span> Required degree or experience
              </li>
              <li className="rounded border border-gray-100 bg-gray-50/70 px-2.5 py-1.5">
                <span className="font-semibold text-gray-900">Weight 3:</span> Core responsibilities &amp; soft skills
              </li>
              <li className="rounded border border-gray-100 bg-gray-50/70 px-2.5 py-1.5">
                <span className="font-semibold text-gray-900">Weight 2 / 1:</span> Preferred (2) &amp; bonus (1) items
              </li>
            </ul>
            <p className="mt-2 text-xs text-gray-500">
              Repeatedly emphasized skills in the posting receive a small emphasis boost (up to +1).
              Duplicate mentions do not create duplicate requirement rows.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">2. Multi-Stage Matching &amp; False-Positive Guards</h3>
            <ul className="mt-2 space-y-1.5 text-gray-600 list-disc pl-5">
              <li>
                <span className="font-medium text-gray-800">Exact &amp; Canonical Alias Matching:</span>{' '}
                Recognizes aliases (e.g., <code className="text-xs">ReactJS</code> → React,{' '}
                <code className="text-xs">Postgres</code> → PostgreSQL) while keeping distinct
                technologies separate (<code className="text-xs">Java</code> vs{' '}
                <code className="text-xs">JavaScript</code>, <code className="text-xs">SQL</code> vs{' '}
                <code className="text-xs">NoSQL</code>, <code className="text-xs">C++</code> vs{' '}
                <code className="text-xs">C#</code>, <code className="text-xs">AWS</code> vs{' '}
                <code className="text-xs">Azure</code>).
              </li>
              <li>
                <span className="font-medium text-gray-800">Evidence Strength:</span> Distinguishes
                skills merely listed in a Skills section (<em>Mentioned</em>) from skills applied in
                Projects or Experience (<em>Demonstrated</em> / <em>Strongly Demonstrated</em>).
              </li>
              <li>
                <span className="font-medium text-gray-800">Partial Matches (45% credit):</span>{' '}
                Related evidence (such as Node.js/Express backend work when REST API is requested)
                is surfaced transparently as partial rather than falsely marked satisfied.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">3. Separate Resume Quality Score</h3>
            <p className="mt-1 text-gray-600">
              Resume Quality evaluates structure, contact details, action verbs, measurable details,
              and readability independently from how well your skills align with a specific job.
            </p>
          </section>

          <div className="flex items-start gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-950">
            <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">
                Vitaegrid estimates requirement alignment based on the information present in your
                resume. It cannot predict hiring decisions.
              </p>
              <p className="mt-1 text-indigo-800/90">
                Weights are transparent heuristics designed for self-review, not proprietary ATS
                scores or scientifically validated hiring predictors.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500 pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              Your resume and analysis are processed locally in your browser. Vitaegrid does not upload
              your resume to a server.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
