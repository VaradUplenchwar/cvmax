import { JobDescription } from '../types';
import { countWords } from '../engine/preprocessing';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateAnalysisInputs(
  resumeText: string,
  job: Pick<JobDescription, 'title' | 'rawText'>,
): ValidationResult {
  const errors: string[] = [];

  if (!resumeText || resumeText.trim().length === 0) {
    errors.push('Please upload a resume or paste your resume text before running an analysis.');
  } else if (countWords(resumeText) < 20) {
    errors.push('Your resume text looks too short (under 20 words). Please paste your full resume for accurate matching.');
  }

  if (!job.title || job.title.trim().length < 2) {
    errors.push('Please enter a job title (for example, "Junior Frontend Engineer").');
  }

  if (!job.rawText || job.rawText.trim().length === 0) {
    errors.push('Please paste the job description you want to analyze against.');
  } else if (countWords(job.rawText) < 15) {
    errors.push('The job description is too short (under 15 words). Paste the full requirements and responsibilities.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'Text input';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
