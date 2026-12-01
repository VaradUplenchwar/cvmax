import {
  Requirement,
  RequirementKind,
  RequirementPriority,
} from '../types';
import { findSkillOccurrencesInText } from './extraction';
import { cleanBulletPrefix, normalizeWhitespace, splitLines } from './preprocessing';

interface SectionContext {
  priority: RequirementPriority;
  inRequirementsBlock: boolean;
}

const REQUIRED_SIGNALS =
  /\b(?:required|must have|must-have|mandatory|essential|minimum qualifications|basic qualifications|what you bring|you have|you will need|requires?|needed|strong proficiency)\b/i;

const PREFERRED_SIGNALS =
  /\b(?:preferred|nice to have|nice-to-have|desirable|plus|advantageous|familiarity with|exposure to|would be a plus|good to have)\b/i;

const BONUS_SIGNALS = /\b(?:bonus|optional|extra credit|icing on the cake)\b/i;

const RESPONSIBILITY_SIGNALS =
  /\b(?:responsibilities|what you(?:'ll| will) do|day to day|role overview|your impact|key duties)\b/i;

const EDUCATION_PATTERN =
  /\b(?:bachelor(?:'s)?|b\.?tech|b\.?e\.?|b\.?s\.?|computer science|software engineering|master(?:'s)?|degree in|currently enrolled|pursuing a degree)\b/i;

const EXPERIENCE_PATTERN =
  /\b(?:\d+\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience|internship experience|hands-on experience|production experience|prior experience)\b/i;

function detectLinePriority(line: string, sectionPriority: RequirementPriority): RequirementPriority {
  if (BONUS_SIGNALS.test(line)) return 'bonus';
  if (PREFERRED_SIGNALS.test(line)) return 'preferred';
  if (REQUIRED_SIGNALS.test(line)) return 'required';
  return sectionPriority;
}

function classifyKindFromSkill(category: string): RequirementKind {
  if (category === 'tools') return 'tool';
  if (category === 'soft_skill') return 'soft_skill';
  return 'technical_skill';
}

function computeBaseWeight(priority: RequirementPriority, kind: RequirementKind): number {
  if (priority === 'bonus') return 1;
  if (priority === 'preferred') return 2;
  // Required / core items
  if (kind === 'technical_skill' || kind === 'tool') return 5;
  if (kind === 'education' || kind === 'experience') return 4;
  if (kind === 'responsibility') return 3;
  return 3;
}

function buildImportanceReason(
  priority: RequirementPriority,
  kind: RequirementKind,
  mentionCount: number,
): string {
  const priorityLabel =
    priority === 'required'
      ? 'Listed as a core/required qualification'
      : priority === 'preferred'
        ? 'Listed as preferred / nice-to-have'
        : 'Listed as a bonus qualification';

  const kindLabel =
    kind === 'technical_skill'
      ? 'technical skill'
      : kind === 'tool'
        ? 'developer tool'
        : kind === 'education'
          ? 'education qualification'
          : kind === 'experience'
            ? 'experience expectation'
            : kind === 'responsibility'
              ? 'core responsibility'
              : 'collaboration / soft skill';

  const emphasis = mentionCount > 1 ? ` and referenced ${mentionCount} times in the posting.` : '.';
  return `${priorityLabel} (${kindLabel})${emphasis}`;
}

/**
 * Extracts structured, deduplicated, weighted requirements from a raw job description.
 */
export function extractRequirementsFromJD(rawJd: string): Requirement[] {
  const normalized = normalizeWhitespace(rawJd);
  if (!normalized) return [];

  const lines = splitLines(normalized);
  const requirementsMap = new Map<string, Requirement>();

  let context: SectionContext = {
    priority: 'required',
    inRequirementsBlock: false,
  };

  for (const rawLine of lines) {
    const line = cleanBulletPrefix(rawLine);
    if (!line) continue;

    const skillsInLine = findSkillOccurrencesInText(line);
    const isBulletLine = /^\s*(?:[•▪◦‣⁃–—*-]|\d+[.)])\s*/.test(rawLine);

    // Update section-level context on header-like lines (never skip lines containing skills/edu/exp)
    const isShortHeader =
      !isBulletLine && line.length <= 65 && !/[.!?]$/.test(line.replace(/:$/, ''));
    if (isShortHeader) {
      let updatedContext = false;
      if (BONUS_SIGNALS.test(line)) {
        context = { priority: 'bonus', inRequirementsBlock: true };
        updatedContext = true;
      } else if (PREFERRED_SIGNALS.test(line)) {
        context = { priority: 'preferred', inRequirementsBlock: true };
        updatedContext = true;
      } else if (REQUIRED_SIGNALS.test(line)) {
        context = { priority: 'required', inRequirementsBlock: true };
        updatedContext = true;
      } else if (RESPONSIBILITY_SIGNALS.test(line)) {
        context = { priority: 'required', inRequirementsBlock: false };
        updatedContext = true;
      }

      if (
        updatedContext &&
        skillsInLine.length === 0 &&
        !EDUCATION_PATTERN.test(line) &&
        !EXPERIENCE_PATTERN.test(line)
      ) {
        continue;
      }
    }

    const linePriority = detectLinePriority(line, context.priority);

    for (const occ of skillsInLine) {
      const key = `skill:${occ.skill.id}`;
      const existing = requirementsMap.get(key);
      const kind = classifyKindFromSkill(occ.skill.category);

      if (existing) {
        existing.mentionCount += occ.count;
        // Upgrade priority if explicitly required elsewhere
        if (linePriority === 'required' && existing.priority !== 'required') {
          existing.priority = 'required';
          existing.baseWeight = computeBaseWeight('required', existing.kind);
        }
        const emphasisBoost = existing.mentionCount >= 3 ? 1 : existing.mentionCount === 2 ? 0.5 : 0;
        existing.weight = Math.min(6, Number((existing.baseWeight + emphasisBoost).toFixed(1)));
        existing.importanceReason = buildImportanceReason(
          existing.priority,
          existing.kind,
          existing.mentionCount,
        );
      } else {
        const baseWeight = computeBaseWeight(linePriority, kind);
        const emphasisBoost = occ.count >= 3 ? 1 : occ.count === 2 ? 0.5 : 0;
        requirementsMap.set(key, {
          id: key,
          label: occ.skill.canonicalName,
          rawText: line,
          canonicalSkillId: occ.skill.id,
          category: occ.skill.category,
          priority: linePriority,
          kind,
          baseWeight,
          weight: Math.min(6, baseWeight + emphasisBoost),
          mentionCount: occ.count,
          importanceReason: buildImportanceReason(linePriority, kind, occ.count),
        });
      }
    }

    // Extract education requirement if explicitly stated
    if (EDUCATION_PATTERN.test(line)) {
      const key = 'edu:degree';
      if (!requirementsMap.has(key)) {
        const eduLabel = extractConcisePhrase(line, EDUCATION_PATTERN, 'Relevant degree / CS coursework');
        const baseWeight = computeBaseWeight(linePriority, 'education');
        requirementsMap.set(key, {
          id: key,
          label: eduLabel,
          rawText: line,
          priority: linePriority,
          kind: 'education',
          baseWeight,
          weight: baseWeight,
          mentionCount: 1,
          importanceReason: buildImportanceReason(linePriority, 'education', 1),
        });
      }
    }

    // Extract experience requirement if explicitly stated
    if (EXPERIENCE_PATTERN.test(line)) {
      const key = 'exp:years';
      if (!requirementsMap.has(key)) {
        const expLabel = extractConcisePhrase(line, EXPERIENCE_PATTERN, 'Relevant practical experience');
        const baseWeight = computeBaseWeight(linePriority, 'experience');
        requirementsMap.set(key, {
          id: key,
          label: expLabel,
          rawText: line,
          priority: linePriority,
          kind: 'experience',
          baseWeight,
          weight: baseWeight,
          mentionCount: 1,
          importanceReason: buildImportanceReason(linePriority, 'experience', 1),
        });
      }
    }
  }

  // Sort by weight descending, then required -> preferred -> bonus
  const priorityOrder: Record<RequirementPriority, number> = {
    required: 0,
    preferred: 1,
    bonus: 2,
  };

  return Array.from(requirementsMap.values()).sort((a, b) => {
    if (b.weight !== a.weight) return b.weight - a.weight;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

function extractConcisePhrase(line: string, pattern: RegExp, fallback: string): string {
  const match = line.match(pattern);
  if (!match) return fallback;
  if (line.length <= 68) return line;
  if (pattern === EDUCATION_PATTERN) {
    return /master/i.test(line)
      ? "Master's or Bachelor's in CS / Engineering"
      : "Bachelor's degree (or coursework) in CS / related field";
  }
  return match[0].trim().replace(/^[a-z]/, (c) => c.toUpperCase());
}
