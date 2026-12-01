import {
  AnalysisResult,
  JobDescription,
  Resume,
  ResumeSourceType,
} from '../types';
import { evaluateSkillEvidence } from './evidenceDetection';
import { detectResumeSections, findSkillOccurrencesInText } from './extraction';
import { matchRequirementsAgainstResume } from './matching';
import { countWords, normalizeWhitespace } from './preprocessing';
import {
  generateBulletImprovements,
  generateRecommendations,
  generateSkillGapRoadmap,
  generateTailoringAdvice,
} from './recommendations';
import { extractRequirementsFromJD } from './requirementClassification';
import { analyzeResumeQuality } from './resumeQuality';
import {
  buildApplyRecommendation,
  classifyScoreCategory,
  computeCoverageBreakdown,
  computeWeightedMatchScore,
  generateScoreInterpretation,
} from './scoring';

export function buildResumeModel(params: {
  id?: string;
  fileName: string;
  fileSizeBytes?: number;
  sourceType: ResumeSourceType;
  rawText: string;
}): Resume {
  const normalizedText = normalizeWhitespace(params.rawText);
  return {
    id: params.id ?? `resume-${Date.now()}`,
    fileName: params.fileName,
    fileSizeBytes: params.fileSizeBytes,
    sourceType: params.sourceType,
    rawText: params.rawText,
    normalizedText,
    detectedSections: detectResumeSections(params.rawText),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Deterministic, browser-local analysis pipeline.
 * Independent of UI components and external APIs.
 */
export function runAnalysis(params: {
  resume: Resume;
  job: JobDescription;
  analysisId?: string;
  isSample?: boolean;
}): AnalysisResult {
  const { resume, job } = params;
  const createdAt = new Date().toISOString();

  const requirements = extractRequirementsFromJD(job.rawText);
  const resumeSkillOccurrences = findSkillOccurrencesInText(resume.rawText);
  const matches = matchRequirementsAgainstResume(
    requirements,
    resume,
    resumeSkillOccurrences,
  );

  const { matchScore, totalWeight, earnedWeight } = computeWeightedMatchScore(matches);
  const scoreCategory = classifyScoreCategory(matchScore);
  const coverage = computeCoverageBreakdown(matches);
  const scoreInterpretation = generateScoreInterpretation(
    matchScore,
    matches,
    coverage,
  );
  const shouldApply = buildApplyRecommendation(matchScore, matches, coverage);

  const matchedRequirements = matches.filter((m) => m.status === 'matched');
  const partialRequirements = matches.filter((m) => m.status === 'partial');
  const missingRequirements = matches.filter((m) => m.status === 'missing');

  const recommendations = generateRecommendations(matches, resume);
  const bulletImprovements = generateBulletImprovements(resume);
  const tailoringAdvice = generateTailoringAdvice(matches, resume);
  const roadmap = generateSkillGapRoadmap(matches);
  const resumeQuality = analyzeResumeQuality(resume);

  const detectedResumeSkills = resumeSkillOccurrences.map((occ) => {
    const ev = evaluateSkillEvidence(resume, occ);
    return {
      skillId: occ.skill.id,
      canonicalName: occ.skill.canonicalName,
      category: occ.skill.category,
      evidenceStrength: ev.strength,
    };
  });

  const jobLabel = job.company ? `${job.title} — ${job.company}` : job.title;

  return {
    id: params.analysisId ?? `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: jobLabel || 'Untitled Role Analysis',
    createdAt,
    isSample: params.isSample,
    resumeSummary: {
      fileName: resume.fileName,
      sourceType: resume.sourceType,
      wordCount: countWords(resume.rawText),
      rawText: resume.rawText,
    },
    job,
    matchScore,
    scoreCategory,
    scoreInterpretation,
    totalWeight,
    earnedWeight,
    matches,
    matchedRequirements,
    partialRequirements,
    missingRequirements,
    coverage,
    shouldApply,
    recommendations,
    bulletImprovements,
    tailoringAdvice,
    roadmap,
    resumeQuality,
    detectedResumeSkills,
  };
}
