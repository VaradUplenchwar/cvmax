import { AlertCircle, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { ExperienceLevel } from '../../types';
import { countWords } from '../../engine/preprocessing';

export interface JobFormValues {
  title: string;
  company: string;
  location: string;
  experienceLevel: ExperienceLevel;
  rawText: string;
}

interface JobInputPanelProps {
  value: JobFormValues;
  onChange: (next: JobFormValues) => void;
  onLoadSampleJob: () => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  validationErrors: string[];
}

export function JobInputPanel({
  value,
  onChange,
  onLoadSampleJob,
  onAnalyze,
  isAnalyzing,
  validationErrors,
}: JobInputPanelProps) {
  const update = <K extends keyof JobFormValues>(key: K, fieldVal: JobFormValues[K]) => {
    onChange({ ...value, [key]: fieldVal });
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">2. Target Job Description</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Paste the full posting so Vitaegrid can extract weighted requirements and skills.
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadSampleJob}
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:underline"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Load example JD</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="job-title" className="block text-xs font-medium text-gray-700 mb-1">
            Job Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="job-title"
            type="text"
            value={value.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g., Junior Frontend Engineer"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="job-company" className="block text-xs font-medium text-gray-700 mb-1">
            Company <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            id="job-company"
            type="text"
            value={value.company}
            onChange={(e) => update('company', e.target.value)}
            placeholder="e.g., Northstar Cloud Labs"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="job-location" className="block text-xs font-medium text-gray-700 mb-1">
            Location <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            id="job-location"
            type="text"
            value={value.location}
            onChange={(e) => update('location', e.target.value)}
            placeholder="e.g., Remote / Bengaluru"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="job-level" className="block text-xs font-medium text-gray-700 mb-1">
            Experience Level <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <select
            id="job-level"
            value={value.experienceLevel}
            onChange={(e) => update('experienceLevel', e.target.value as ExperienceLevel)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="unspecified">Not specified</option>
            <option value="internship">Internship</option>
            <option value="entry">Entry-level / New Grad</option>
            <option value="mid">Mid-level (2–5 yrs)</option>
            <option value="senior">Senior (5+ yrs)</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="job-description" className="text-xs font-medium text-gray-700">
            Complete Job Description <span className="text-rose-500">*</span>
          </label>
          <span className="text-[11px] text-gray-400 tabular-nums">
            {countWords(value.rawText)} words
          </span>
        </div>
        <textarea
          id="job-description"
          rows={11}
          value={value.rawText}
          onChange={(e) => update('rawText', e.target.value)}
          placeholder="Paste the full job responsibilities, required qualifications, and preferred skills..."
          className="w-full flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs leading-relaxed text-gray-800 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {validationErrors.length > 0 && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 space-y-1"
        >
          {validationErrors.map((err) => (
            <div key={err} className="flex items-start gap-2">
              <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing fit...</span>
            </>
          ) : (
            <>
              <span>Analyze Job Fit</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
