import { useCallback, useEffect, useState } from 'react';
import { AppShell, AppView } from './components/layout/AppShell';
import { JobFormValues } from './components/analysis/JobInputPanel';
import { HowScoringWorksModal } from './components/ui/HowScoringWorksModal';
import { ToastContainer, ToastItem } from './components/ui/Toast';
import { SAMPLE_JOB_DESCRIPTION } from './data/sampleJobDescription';
import { SAMPLE_RESUME_FILE_NAME, SAMPLE_RESUME_TEXT } from './data/sampleResume';
import { buildResumeModel, runAnalysis } from './engine/analyzer';
import { AnalyzePage } from './pages/AnalyzePage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { ResultsPage } from './pages/ResultsPage';
import { AnalysisResult, JobDescription, Resume, SavedAnalysisRecord } from './types';
import {
  deleteSavedAnalysis,
  loadActiveResume,
  loadSavedAnalyses,
  renameSavedAnalysis,
  saveActiveResume,
  upsertSavedAnalysis,
} from './utils/storage';
import { validateAnalysisInputs } from './utils/validation';

const EMPTY_JOB_FORM: JobFormValues = {
  title: '',
  company: '',
  location: '',
  experienceLevel: 'unspecified',
  rawText: '',
};

export function App() {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [activeResume, setActiveResume] = useState<Resume | null>(() => loadActiveResume());
  const [jobForm, setJobForm] = useState<JobFormValues>(EMPTY_JOB_FORM);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysisRecord[]>(() =>
    loadSavedAnalyses(),
  );
  const [activeResult, setActiveResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    saveActiveResume(activeResume);
  }, [activeResume]);

  const handleBuildResume = useCallback(
    (params: {
      fileName: string;
      fileSizeBytes?: number;
      sourceType: Resume['sourceType'];
      rawText: string;
    }) => buildResumeModel(params),
    [],
  );

  const handleResumeChange = (next: Resume | null) => {
    setActiveResume(next);
    setValidationErrors([]);
  };

  const handleLoadSampleResume = () => {
    const sample = buildResumeModel({
      id: 'sample-resume',
      fileName: SAMPLE_RESUME_FILE_NAME,
      sourceType: 'sample',
      rawText: SAMPLE_RESUME_TEXT,
    });
    setActiveResume(sample);
    setValidationErrors([]);
    pushToast('Loaded sample student resume', 'success');
  };

  const handleLoadSampleJob = () => {
    setJobForm({
      title: SAMPLE_JOB_DESCRIPTION.title,
      company: SAMPLE_JOB_DESCRIPTION.company ?? '',
      location: SAMPLE_JOB_DESCRIPTION.location ?? '',
      experienceLevel: SAMPLE_JOB_DESCRIPTION.experienceLevel,
      rawText: SAMPLE_JOB_DESCRIPTION.rawText,
    });
    setValidationErrors([]);
    pushToast('Loaded example job description', 'success');
  };

  const executeAndSaveAnalysis = (
    resumeToRun: Resume,
    jobToRun: JobDescription,
    isSample = false,
  ) => {
    setIsAnalyzing(true);
    window.setTimeout(() => {
      const result = runAnalysis({
        resume: resumeToRun,
        job: jobToRun,
        isSample,
      });

      const record: SavedAnalysisRecord = {
        id: result.id,
        name: result.name,
        createdAt: result.createdAt,
        result,
      };

      const nextList = upsertSavedAnalysis(record);
      setSavedAnalyses(nextList);
      setActiveResult(result);
      setIsAnalyzing(false);
      setCurrentView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      pushToast(
        isSample
          ? 'Generated sample analysis using the Vitaegrid engine'
          : `Analysis complete: ${result.matchScore}% alignment`,
        'success',
      );
    }, 180);
  };

  const handleRunSample = () => {
    const sampleResume = buildResumeModel({
      id: 'sample-resume',
      fileName: SAMPLE_RESUME_FILE_NAME,
      sourceType: 'sample',
      rawText: SAMPLE_RESUME_TEXT,
    });
    const sampleJob: JobDescription = {
      id: 'sample-job',
      ...SAMPLE_JOB_DESCRIPTION,
    };

    setActiveResume(sampleResume);
    setJobForm({
      title: sampleJob.title,
      company: sampleJob.company ?? '',
      location: sampleJob.location ?? '',
      experienceLevel: sampleJob.experienceLevel,
      rawText: sampleJob.rawText,
    });
    setValidationErrors([]);
    executeAndSaveAnalysis(sampleResume, sampleJob, true);
  };

  const handleAnalyze = () => {
    const validation = validateAnalysisInputs(activeResume?.rawText ?? '', jobForm);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      pushToast('Please complete the required resume and job fields', 'error');
      return;
    }

    setValidationErrors([]);
    const resumeModel =
      activeResume ??
      buildResumeModel({
        fileName: 'Pasted_Resume.txt',
        sourceType: 'pasted',
        rawText: '',
      });

    const jobModel: JobDescription = {
      id: `job-${Date.now()}`,
      title: jobForm.title.trim(),
      company: jobForm.company.trim() || undefined,
      location: jobForm.location.trim() || undefined,
      experienceLevel: jobForm.experienceLevel,
      rawText: jobForm.rawText.trim(),
    };

    executeAndSaveAnalysis(resumeModel, jobModel, false);
  };

  const handleOpenSaved = (record: SavedAnalysisRecord) => {
    setActiveResult(record.result);
    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRenameSaved = (id: string, nextName: string) => {
    const nextList = renameSavedAnalysis(id, nextName);
    setSavedAnalyses(nextList);
    if (activeResult?.id === id) {
      setActiveResult({ ...activeResult, name: nextName });
    }
    pushToast('Analysis renamed', 'success');
  };

  const handleDeleteSaved = (id: string) => {
    const nextList = deleteSavedAnalysis(id);
    setSavedAnalyses(nextList);
    if (activeResult?.id === id) {
      setActiveResult(null);
      if (currentView === 'results') {
        setCurrentView('history');
      }
    }
    pushToast('Saved analysis deleted', 'info');
  };

  const handleEditInputsFromResult = () => {
    if (activeResult) {
      setJobForm({
        title: activeResult.job.title,
        company: activeResult.job.company ?? '',
        location: activeResult.job.location ?? '',
        experienceLevel: activeResult.job.experienceLevel,
        rawText: activeResult.job.rawText,
      });
      if (activeResult.resumeSummary.rawText) {
        setActiveResume(
          buildResumeModel({
            fileName: activeResult.resumeSummary.fileName,
            sourceType: activeResult.resumeSummary.sourceType,
            rawText: activeResult.resumeSummary.rawText,
          }),
        );
      }
    }
    setCurrentView('analyze');
  };

  return (
    <AppShell
      currentView={currentView}
      hasActiveResult={Boolean(activeResult)}
      savedCount={savedAnalyses.length}
      onNavigate={(view) => {
        setCurrentView(view);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onOpenMethodology={() => setMethodologyOpen(true)}
      onRunSample={handleRunSample}
    >
      {currentView === 'dashboard' && (
        <DashboardPage
          activeResume={activeResume}
          savedAnalyses={savedAnalyses}
          onStartNewAnalysis={() => setCurrentView('analyze')}
          onExploreSample={handleRunSample}
          onOpenAnalysis={handleOpenSaved}
          onViewHistory={() => setCurrentView('history')}
        />
      )}

      {currentView === 'analyze' && (
        <AnalyzePage
          resume={activeResume}
          jobForm={jobForm}
          isAnalyzing={isAnalyzing}
          validationErrors={validationErrors}
          onResumeChange={handleResumeChange}
          onJobFormChange={(next) => {
            setJobForm(next);
            if (validationErrors.length > 0) setValidationErrors([]);
          }}
          onLoadSampleResume={handleLoadSampleResume}
          onLoadSampleJob={handleLoadSampleJob}
          onTryDemo={handleRunSample}
          onAnalyze={handleAnalyze}
          onBuildResume={handleBuildResume}
        />
      )}

      {currentView === 'results' && activeResult && (
        <ResultsPage
          result={activeResult}
          onEditInputs={handleEditInputsFromResult}
          onOpenCompare={() => setCurrentView('history')}
          onOpenMethodology={() => setMethodologyOpen(true)}
          onToast={(msg) => pushToast(msg, 'success')}
        />
      )}

      {currentView === 'history' && (
        <HistoryPage
          records={savedAnalyses}
          onOpen={handleOpenSaved}
          onRename={handleRenameSaved}
          onDelete={handleDeleteSaved}
          onStartNew={() => setCurrentView('analyze')}
        />
      )}

      <HowScoringWorksModal
        open={methodologyOpen}
        onClose={() => setMethodologyOpen(false)}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppShell>
  );
}

export default App;
