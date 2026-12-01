import { Resume, SavedAnalysisRecord } from '../types';

const ANALYSES_KEY = 'cvmax_saved_analyses_v1';
const ACTIVE_RESUME_KEY = 'cvmax_active_resume_v1';

export function loadSavedAnalyses(): SavedAnalysisRecord[] {
  try {
    const raw = window.localStorage.getItem(ANALYSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedAnalysisRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveAllAnalyses(records: SavedAnalysisRecord[]): void {
  try {
    window.localStorage.setItem(ANALYSES_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertSavedAnalysis(record: SavedAnalysisRecord): SavedAnalysisRecord[] {
  const existing = loadSavedAnalyses().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, 30);
  saveAllAnalyses(next);
  return next;
}

export function renameSavedAnalysis(id: string, newName: string): SavedAnalysisRecord[] {
  const trimmed = newName.trim();
  const existing = loadSavedAnalyses();
  const next = existing.map((item) =>
    item.id === id && trimmed
      ? { ...item, name: trimmed, result: { ...item.result, name: trimmed } }
      : item,
  );
  saveAllAnalyses(next);
  return next;
}

export function deleteSavedAnalysis(id: string): SavedAnalysisRecord[] {
  const next = loadSavedAnalyses().filter((item) => item.id !== id);
  saveAllAnalyses(next);
  return next;
}

export function loadActiveResume(): Resume | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_RESUME_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Resume;
  } catch {
    return null;
  }
}

export function saveActiveResume(resume: Resume | null): void {
  try {
    if (!resume) {
      window.localStorage.removeItem(ACTIVE_RESUME_KEY);
      return;
    }
    window.localStorage.setItem(ACTIVE_RESUME_KEY, JSON.stringify(resume));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
