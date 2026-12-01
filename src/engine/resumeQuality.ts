import { Resume, ResumeQualityCheck, ResumeQualityReport } from '../types';
import {
  cleanBulletPrefix,
  countWords,
  hasActionVerb,
  hasQuantifiedOutcome,
  splitLines,
} from './preprocessing';

const VAGUE_PHRASES = /\b(?:hardworking|team player|fast learner|go-getter|synergy|results-driven|detail-oriented|self-motivated|passionate about technology)\b/gi;

export function analyzeResumeQuality(resume: Resume): ResumeQualityReport {
  const raw = resume.rawText.trim();
  const wordCount = countWords(raw);
  const { detectedSections } = resume;

  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw);
  const hasPhoneOrLink =
    /(?:\+?\d[\d\s()-]{7,}\d|github\.com|linkedin\.com|https?:\/\/)/i.test(raw);

  const hasSummary = detectedSections.summary.length > 0;
  const hasEducation = detectedSections.education.length > 0;
  const hasSkills = detectedSections.skills.length > 0;
  const hasExperienceOrProjects =
    detectedSections.experience.length > 0 || detectedSections.projects.length > 0;

  const bodyLines = [
    ...detectedSections.experience,
    ...detectedSections.projects,
  ];
  const allLines = splitLines(raw);
  const bulletLines = (bodyLines.length > 0 ? bodyLines : allLines).filter((line) => {
    const cleaned = cleanBulletPrefix(line);
    return cleaned.split(/\s+/).length >= 5;
  });

  const actionCount = bulletLines.filter((line) => hasActionVerb(line)).length;
  const quantifiedCount = bulletLines.filter((line) => hasQuantifiedOutcome(line)).length;
  const weakBulletCount = bulletLines.filter(
    (line) => !hasActionVerb(line) && !hasQuantifiedOutcome(line),
  ).length;

  const actionVerbRatio =
    bulletLines.length > 0 ? Math.round((actionCount / bulletLines.length) * 100) : 0;

  const vagueMatches = raw.match(VAGUE_PHRASES) ?? [];
  const reasonableLength = wordCount >= 180 && wordCount <= 950;

  // Check repetition of bigrams/words in bullets
  const repeatedBuzzwords = vagueMatches.length >= 3;

  const checks: ResumeQualityCheck[] = [
    {
      id: 'contact',
      label: 'Contact information & links',
      passed: hasEmail && hasPhoneOrLink,
      note:
        hasEmail && hasPhoneOrLink
          ? 'Email and phone/portfolio/GitHub link detected.'
          : 'Include a clear email address and GitHub, LinkedIn, or portfolio URL.',
      severity: hasEmail ? 'good' : 'warning',
    },
    {
      id: 'sections',
      label: 'Core resume sections',
      passed: hasEducation && hasSkills && hasExperienceOrProjects,
      note:
        hasEducation && hasSkills && hasExperienceOrProjects
          ? 'Education, Skills, and Experience/Projects sections detected.'
          : `Missing clear section(s): ${[
              !hasEducation && 'Education',
              !hasSkills && 'Skills',
              !hasExperienceOrProjects && 'Experience or Projects',
            ]
              .filter(Boolean)
              .join(', ')}.`,
      severity: hasEducation && hasSkills && hasExperienceOrProjects ? 'good' : 'warning',
    },
    {
      id: 'summary',
      label: 'Summary or objective',
      passed: hasSummary,
      note: hasSummary
        ? 'Summary/objective section detected.'
        : 'Optional, but a brief 2-line summary helps orient reviewers quickly.',
      severity: hasSummary ? 'good' : 'info',
    },
    {
      id: 'action-verbs',
      label: 'Action-oriented bullets',
      passed: actionVerbRatio >= 55 && bulletLines.length >= 3,
      note:
        bulletLines.length > 0
          ? `${actionVerbRatio}% of evaluated lines start with or use clear action verbs.`
          : 'Add structured bullet points describing what you built and delivered.',
      severity: actionVerbRatio >= 55 ? 'good' : 'warning',
    },
    {
      id: 'outcomes',
      label: 'Concrete scope & measurable outcomes',
      passed: quantifiedCount >= 1,
      note:
        quantifiedCount >= 1
          ? `Found ${quantifiedCount} bullet(s) with concrete numbers, scale, or measurable outcomes.`
          : 'Consider adding real scope or metrics (e.g., user count, latency reduction, dataset size) where truthful.',
      severity: quantifiedCount >= 1 ? 'good' : 'info',
    },
    {
      id: 'vague-language',
      label: 'Low buzzword / filler density',
      passed: !repeatedBuzzwords,
      note: repeatedBuzzwords
        ? `Detected ${vagueMatches.length} generic filler phrases (e.g., "${vagueMatches[0]}"). Replace generic adjectives with concrete work.`
        : 'Language stays focused on concrete work rather than generic buzzwords.',
      severity: repeatedBuzzwords ? 'warning' : 'good',
    },
    {
      id: 'length',
      label: 'Resume length & readability',
      passed: reasonableLength,
      note:
        wordCount < 180
          ? `Resume looks quite brief (${wordCount} words). Ensure projects and coursework are adequately explained.`
          : wordCount > 950
            ? `Resume is fairly long (${wordCount} words). Consider tightening bullets for scannability.`
            : `Balanced length (${wordCount} words) for scannable review.`,
      severity: reasonableLength ? 'good' : 'info',
    },
  ];

  // Heuristic score out of 100 (independent of job compatibility)
  let score = 0;
  if (hasEmail) score += 12;
  if (hasPhoneOrLink) score += 8;
  if (hasEducation) score += 14;
  if (hasSkills) score += 14;
  if (hasExperienceOrProjects) score += 18;
  if (hasSummary) score += 6;
  score += Math.round((Math.min(100, actionVerbRatio) / 100) * 14);
  if (quantifiedCount >= 2) score += 6;
  else if (quantifiedCount === 1) score += 3;
  if (!repeatedBuzzwords) score += 4;
  if (reasonableLength) score += 4;

  score = Math.max(0, Math.min(100, score));

  const label: ResumeQualityReport['label'] =
    score >= 82
      ? 'Strong'
      : score >= 65
        ? 'Solid'
        : score >= 45
          ? 'Needs polish'
          : 'Incomplete';

  const strengths = checks.filter((c) => c.passed).map((c) => c.label);
  const improvements = checks.filter((c) => !c.passed).map((c) => c.note);

  return {
    score,
    label,
    wordCount,
    bulletCount: bulletLines.length,
    weakBulletCount,
    actionVerbRatio,
    checks,
    strengths,
    improvements,
  };
}
