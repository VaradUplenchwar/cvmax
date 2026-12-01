import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { Resume } from '../../types';
import { countWords } from '../../engine/preprocessing';
import { extractTextFromDocx, extractTextFromTxt } from '../../utils/docxParser';
import { extractTextFromPdf, ScannedPdfError } from '../../utils/pdfParser';
import { formatFileSize } from '../../utils/validation';

interface ResumeInputPanelProps {
  resume: Resume | null;
  onResumeChange: (resume: Resume | null) => void;
  onLoadSampleResume: () => void;
  onBuildResume: (params: {
    fileName: string;
    fileSizeBytes?: number;
    sourceType: Resume['sourceType'];
    rawText: string;
  }) => Resume;
}

type ParsingStatus = 'idle' | 'parsing' | 'parsed' | 'error';

export function ResumeInputPanel({
  resume,
  onResumeChange,
  onLoadSampleResume,
  onBuildResume,
}: ResumeInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<ParsingStatus>(resume ? 'parsed' : 'idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showTextEditor, setShowTextEditor] = useState<boolean>(Boolean(resume?.rawText));

  const processFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    setErrorMessage(null);
    setStatus('parsing');
    setStatusMessage(`Parsing ${file.name} locally...`);

    try {
      let extracted = '';
      let sourceType: Resume['sourceType'] = 'txt';
      let extraNote = '';

      if (ext === 'pdf' || file.type === 'application/pdf') {
        const res = await extractTextFromPdf(file);
        extracted = res.text;
        sourceType = 'pdf';
        extraNote = res.pageCount ? ` (${res.pageCount} page${res.pageCount > 1 ? 's' : ''})` : '';
      } else if (
        ext === 'docx' ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        const res = await extractTextFromDocx(file);
        extracted = res.text;
        sourceType = 'docx';
      } else if (ext === 'txt' || file.type === 'text/plain') {
        const res = await extractTextFromTxt(file);
        extracted = res.text;
        sourceType = 'txt';
      } else {
        throw new Error(
          'Unsupported file format. Please upload a PDF, DOCX, or TXT file, or paste your resume text below.',
        );
      }

      const nextResume = onBuildResume({
        fileName: file.name,
        fileSizeBytes: file.size,
        sourceType,
        rawText: extracted,
      });
      onResumeChange(nextResume);
      setStatus('parsed');
      setStatusMessage(`Extracted ${countWords(extracted)} words${extraNote}`);
      setShowTextEditor(true);
    } catch (err) {
      setStatus('error');
      setStatusMessage('');
      if (err instanceof ScannedPdfError) {
        setErrorMessage(err.message);
        setShowTextEditor(true);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
        setShowTextEditor(true);
      } else {
        setErrorMessage('Could not parse this file. Please paste your resume text manually.');
        setShowTextEditor(true);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleTextEdit = (nextText: string) => {
    if (!nextText.trim() && !resume) {
      return;
    }
    const updated = onBuildResume({
      fileName: resume?.fileName ?? 'Pasted_Resume.txt',
      fileSizeBytes: resume?.fileSizeBytes,
      sourceType: resume?.sourceType ?? 'pasted',
      rawText: nextText,
    });
    onResumeChange(updated);
    setStatus(nextText.trim() ? 'parsed' : 'idle');
    setErrorMessage(null);
  };

  const handleClear = () => {
    onResumeChange(null);
    setStatus('idle');
    setStatusMessage('');
    setErrorMessage(null);
  };

  const detectedSectionCount = resume
    ? Object.entries(resume.detectedSections).filter(
        ([k, lines]) => k !== 'other' && k !== 'contact' && lines.length > 0,
      ).length
    : 0;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">1. Your Resume</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Upload PDF, DOCX, or TXT, or paste text directly. Everything stays in your browser.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onLoadSampleResume();
            setStatus('parsed');
            setErrorMessage(null);
            setStatusMessage('Loaded sample student resume');
            setShowTextEditor(true);
          }}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus:underline"
        >
          Load sample resume
        </button>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`mt-4 rounded-lg border border-dashed p-5 text-center transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/50'
            : 'border-gray-300 bg-gray-50/60 hover:border-gray-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={handleFileSelect}
          className="hidden"
          aria-label="Upload resume file"
        />

        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600">
          {status === 'parsing' ? (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
        </div>

        <p className="mt-2.5 text-sm font-medium text-gray-800">
          {status === 'parsing' ? statusMessage : 'Drop your resume here, or browse files'}
        </p>
        <p className="mt-1 text-xs text-gray-500">Supports PDF (text-based), DOCX, and TXT</p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {resume ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replace file</span>
              </>
            ) : (
              <>
                <FileText className="h-3.5 w-3.5" />
                <span>Choose file</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowTextEditor((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{showTextEditor ? 'Hide text editor' : 'Paste or edit text'}</span>
          </button>
        </div>
      </div>

      {/* Error message */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">{errorMessage}</div>
        </div>
      )}

      {/* Active file metadata */}
      {resume && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-gray-900">{resume.fileName}</p>
              <p className="text-[11px] text-gray-500">
                {formatFileSize(resume.fileSizeBytes)} · {countWords(resume.rawText)} words ·{' '}
                {detectedSectionCount} section{detectedSectionCount === 1 ? '' : 's'} detected
                {statusMessage && status === 'parsed' ? ` · ${statusMessage}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-gray-500 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        </div>
      )}

      {/* Editable extracted / pasted text */}
      {showTextEditor && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="resume-text-editor"
              className="text-xs font-medium text-gray-700"
            >
              Extracted / Editable Resume Text
            </label>
            <span className="text-[11px] text-gray-400 tabular-nums">
              {countWords(resume?.rawText ?? '')} words
            </span>
          </div>
          <textarea
            id="resume-text-editor"
            rows={13}
            value={resume?.rawText ?? ''}
            onChange={(e) => handleTextEdit(e.target.value)}
            placeholder="Paste your resume text here (Summary, Education, Skills, Experience, Projects)..."
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-gray-800 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <p className="mt-1.5 text-[11px] text-gray-500">
            Tip: You can edit the extracted text directly before analyzing to fix PDF column order or
            test tailoring updates.
          </p>
        </div>
      )}
    </section>
  );
}
