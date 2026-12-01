import {
  Evidence,
  MatchResult,
  Requirement,
  Resume,
} from '../types';
import { evaluateSkillEvidence } from './evidenceDetection';
import { SkillOccurrence } from './extraction';
import { SKILL_BY_ID } from './skillTaxonomy';

const DEGREE_PATTERN =
  /\b(?:b\.?tech|b\.?e\.?|b\.?s\.?|bachelor(?:'s)?|m\.?tech|m\.?s\.?|master(?:'s)?|bca|mca|computer science|software engineering|information technology|data science|university|institute of technology|college)\b/i;

const EXPERIENCE_DATE_PATTERN =
  /\b(?:20\d{2}\s*[-–—]\s*(?:20\d{2}|present|current)|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i;

const YEARS_NUMBER_PATTERN = /(\d+)\+?\s*(?:years?|yrs?)/i;

/**
 * Multi-stage requirement matching pipeline:
 * 1. Exact canonical skill match
 * 2. Alias / canonical dictionary match
 * 3. Contextual evidence evaluation
 * 4. Related-skill partial match with strict false-positive prevention
 */
export function matchRequirementsAgainstResume(
  requirements: Requirement[],
  resume: Resume,
  resumeSkills: SkillOccurrence[],
): MatchResult[] {
  const occurrenceBySkillId = new Map<string, SkillOccurrence>();
  for (const occ of resumeSkills) {
    occurrenceBySkillId.set(occ.skill.id, occ);
  }

  return requirements.map((req) => {
    if (req.canonicalSkillId) {
      return matchSkillRequirement(req, resume, occurrenceBySkillId);
    }
    if (req.kind === 'education') {
      return matchEducationRequirement(req, resume);
    }
    return matchExperienceRequirement(req, resume);
  });
}

function matchSkillRequirement(
  req: Requirement,
  resume: Resume,
  occurrenceBySkillId: Map<string, SkillOccurrence>,
): MatchResult {
  const skillId = req.canonicalSkillId!;
  const directOcc = occurrenceBySkillId.get(skillId);

  if (directOcc) {
    const evidence = evaluateSkillEvidence(resume, directOcc);
    return {
      requirement: req,
      status: 'matched',
      creditRatio: 1,
      earnedWeight: req.weight,
      evidence,
    };
  }

  // Stage 4: Partial related-skill check (never full credit)
  const targetSkill = SKILL_BY_ID[skillId];
  const relatedIds = targetSkill?.relatedIds ?? [];
  const foundRelated: SkillOccurrence[] = [];

  for (const relId of relatedIds) {
    const relOcc = occurrenceBySkillId.get(relId);
    if (relOcc) {
      foundRelated.push(relOcc);
    }
  }

  // Special case: HTML5 satisfies HTML (superset), while HTML alone is only partial for HTML5
  if (skillId === 'html' && occurrenceBySkillId.has('html5')) {
    const html5Occ = occurrenceBySkillId.get('html5')!;
    const evidence = evaluateSkillEvidence(resume, html5Occ);
    return {
      requirement: req,
      status: 'matched',
      creditRatio: 1,
      earnedWeight: req.weight,
      evidence,
    };
  }

  if (foundRelated.length > 0) {
    const primaryRelated = foundRelated[0];
    const relatedNames = foundRelated.map((r) => r.skill.canonicalName).join(', ');
    const creditRatio = 0.45;
    const partialReason = `Your resume shows related experience (${relatedNames}), but does not explicitly mention ${req.label}.`;

    const evidence: Evidence = {
      strength: 'mentioned',
      matchedTerm: primaryRelated.skill.canonicalName,
      matchStage: 'partial_related',
      snippets: primaryRelated.snippets.slice(0, 2),
      sectionHints: ['Related skill evidence'],
      explanation: partialReason,
    };

    return {
      requirement: req,
      status: 'partial',
      creditRatio,
      earnedWeight: Number((req.weight * creditRatio).toFixed(2)),
      evidence,
      partialReason,
      whyItMatters: targetSkill?.summary ?? 'Core competency referenced in the job posting.',
    };
  }

  return {
    requirement: req,
    status: 'missing',
    creditRatio: 0,
    earnedWeight: 0,
    evidence: {
      strength: 'none',
      matchedTerm: '',
      matchStage: 'none',
      snippets: [],
      sectionHints: [],
      explanation: `No direct or related evidence of ${req.label} was detected in your resume.`,
    },
    whyItMatters: targetSkill?.summary ?? 'Referenced in the job requirements.',
  };
}

function matchEducationRequirement(req: Requirement, resume: Resume): MatchResult {
  const eduText = resume.detectedSections.education.join(' ');
  const targetText = eduText || resume.rawText;
  const hasDegree = DEGREE_PATTERN.test(targetText);
  const hasCsField = /\b(?:computer science|software engineering|information technology|computer engineering|data science)\b/i.test(
    targetText,
  );

  if (hasDegree && hasCsField) {
    return {
      requirement: req,
      status: 'matched',
      creditRatio: 1,
      earnedWeight: req.weight,
      evidence: {
        strength: 'demonstrated',
        matchedTerm: 'Relevant degree / coursework',
        matchStage: 'contextual',
        snippets: resume.detectedSections.education.slice(0, 2),
        sectionHints: ['Education'],
        explanation: 'Education section includes a relevant computing/engineering degree or coursework.',
      },
    };
  }

  if (hasDegree) {
    return {
      requirement: req,
      status: 'partial',
      creditRatio: 0.5,
      earnedWeight: Number((req.weight * 0.5).toFixed(2)),
      evidence: {
        strength: 'mentioned',
        matchedTerm: 'Education listed',
        matchStage: 'partial_related',
        snippets: resume.detectedSections.education.slice(0, 2),
        sectionHints: ['Education'],
        explanation: 'Education is listed, though the exact requested degree field is not explicitly stated.',
      },
      partialReason: 'An academic credential is present, but the exact field mentioned in the posting is unclear.',
      whyItMatters: 'Helps verify baseline academic or foundational training.',
    };
  }

  return {
    requirement: req,
    status: 'missing',
    creditRatio: 0,
    earnedWeight: 0,
    evidence: {
      strength: 'none',
      matchedTerm: '',
      matchStage: 'none',
      snippets: [],
      sectionHints: [],
      explanation: 'No clear education section or degree information detected.',
    },
    whyItMatters: 'Many entry-level and technical postings screen for degree status or graduation date.',
  };
}

function matchExperienceRequirement(req: Requirement, resume: Resume): MatchResult {
  const expLines = resume.detectedSections.experience;
  const projLines = resume.detectedSections.projects;
  const requiredYearsMatch = req.rawText.match(YEARS_NUMBER_PATTERN);
  const requiredYears = requiredYearsMatch ? Number(requiredYearsMatch[1]) : 0;

  const hasInternshipOrWork =
    expLines.length > 0 &&
    (EXPERIENCE_DATE_PATTERN.test(expLines.join(' ')) ||
      /\b(?:intern|internship|engineer|developer|analyst|assistant)\b/i.test(expLines.join(' ')));

  if (hasInternshipOrWork && requiredYears <= 1) {
    return {
      requirement: req,
      status: 'matched',
      creditRatio: 1,
      earnedWeight: req.weight,
      evidence: {
        strength: 'demonstrated',
        matchedTerm: 'Relevant experience',
        matchStage: 'contextual',
        snippets: expLines.slice(0, 2),
        sectionHints: ['Experience'],
        explanation: 'Experience section demonstrates prior hands-on work or internship experience.',
      },
    };
  }

  if (hasInternshipOrWork || projLines.length >= 2) {
    const partialReason = hasInternshipOrWork
      ? `Your resume shows work/internship experience, while the posting asks for ${requiredYears}+ years.`
      : 'Your resume demonstrates project work, though formal work experience for the requested duration is not explicit.';
    return {
      requirement: req,
      status: 'partial',
      creditRatio: 0.5,
      earnedWeight: Number((req.weight * 0.5).toFixed(2)),
      evidence: {
        strength: 'mentioned',
        matchedTerm: hasInternshipOrWork ? 'Work / Internship' : 'Applied Projects',
        matchStage: 'partial_related',
        snippets: (expLines.length > 0 ? expLines : projLines).slice(0, 2),
        sectionHints: [expLines.length > 0 ? 'Experience' : 'Projects'],
        explanation: partialReason,
      },
      partialReason,
      whyItMatters: 'Shows practical delivery experience beyond coursework.',
    };
  }

  return {
    requirement: req,
    status: 'missing',
    creditRatio: 0,
    earnedWeight: 0,
    evidence: {
      strength: 'none',
      matchedTerm: '',
      matchStage: 'none',
      snippets: [],
      sectionHints: [],
      explanation: 'No clear work, internship, or hands-on experience timeline detected.',
    },
    whyItMatters: 'Demonstrates readiness to contribute in a production or team workflow.',
  };
}
