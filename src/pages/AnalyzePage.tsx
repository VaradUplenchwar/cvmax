import { Play } from 'lucide-react';
import { Resume } from '../types';
import { JobFormValues, JobInputPanel } from '../components/analysis/JobInputPanel';
import { ResumeInputPanel } from '../components/resume/ResumeInputPanel';

interface AnalyzePageProps {
  resume: Resume | null;
  jobForm: JobFormValues;
  isAnalyzing: boolean;
  validationErrors: string[];
  onResumeChange: (resume: Resume | null) => void;
  onJobFormChange: (next: JobFormValues) => void;
  onLoadSampleResume: () => void;
  onLoadSampleJob: () => void;
  onTryDemo: () => void;
  onAnalyze: () => void;
  onBuildResume: (params: {
    fileName: string;
    fileSizeBytes?: number;
    sourceType: Resume['sourceType'];
    rawText: string;
  }) => Resume;
}

export function AnalyzePage({
  resume,
  jobForm,
  isAnalyzing,
  validationErrors,
  onResumeChange,
  onJobFormChange,
  onLoadSampleResume,
  onLoadSampleJob,
  onTryDemo,
  onAnalyze,
  onBuildResume,
}: AnalyzePageProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/50 px-4 py-3">
        <div>
          <h1 className="text-sm font-semibold text-gray-900">
            Analyze Resume Against a Job Posting
          </h1>
          <p className="text-xs text-gray-600 mt-0.5">
            Provide your resume and the target job description. All matching runs deterministically
            in your browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onTryDemo}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Try Demo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <ResumeInputPanel
          resume={resume}
          onResumeChange={onResumeChange}
          onLoadSampleResume={onLoadSampleResume}
          onBuildResume={onBuildResume}
        />

        <JobInputPanel
          value={jobForm}
          onChange={onJobFormChange}
          onLoadSampleJob={onLoadSampleJob}
          onAnalyze={onAnalyze}
          isAnalyzing={isAnalyzing}
          validationErrors={validationErrors}
        />
      </div>
    </div>
  );
}
