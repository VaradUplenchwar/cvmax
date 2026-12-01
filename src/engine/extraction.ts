import { ResumeSections, Skill } from '../types';
import {
  buildTechTermRegex,
  cleanBulletPrefix,
  normalizeWhitespace,
  splitLines,
} from './preprocessing';
import { CASE_SENSITIVE_TERMS, SKILL_TAXONOMY } from './skillTaxonomy';

export interface SkillOccurrence {
  skill: Skill;
  matchedTerm: string;
  matchStage: 'exact' | 'alias';
  count: number;
  snippets: string[];
}

const SECTION_HEADER_PATTERNS: { key: keyof ResumeSections; pattern: RegExp }[] = [
  { key: 'summary', pattern: /^(?:summary|professional summary|profile|about(?: me)?|objective|career objective)\b[:\s-]*$/i },
  { key: 'skills', pattern: /^(?:skills|technical skills|core competencies|technologies|tech stack|tools & technologies|programming languages)\b[:\s-]*$/i },
  { key: 'experience', pattern: /^(?:experience|work experience|professional experience|employment|internships?|relevant experience)\b[:\s-]*$/i },
  { key: 'projects', pattern: /^(?:projects|academic projects|personal projects|key projects|selected projects)\b[:\s-]*$/i },
  { key: 'education', pattern: /^(?:education|academic background|academics|qualifications)\b[:\s-]*$/i },
  { key: 'certifications', pattern: /^(?:certifications?|licenses?(?:\s*&\s*certifications?)?|courses|achievements|awards)\b[:\s-]*$/i },
];

export function detectResumeSections(rawText: string): ResumeSections {
  const sections: ResumeSections = {
    contact: [],
    summary: [],
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
    other: [],
  };

  const lines = splitLines(rawText);
  let current: keyof ResumeSections = 'contact';

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const cleanHeader = line.replace(/[:\-–—]+$/, '').trim();

    let matchedSection: keyof ResumeSections | null = null;
    if (cleanHeader.length <= 48) {
      for (const entry of SECTION_HEADER_PATTERNS) {
        if (entry.pattern.test(cleanHeader)) {
          matchedSection = entry.key;
          break;
        }
      }
    }

    if (matchedSection) {
      current = matchedSection;
      continue;
    }

    // Move out of contact header if lines look like body paragraphs after first 6 lines
    if (current === 'contact' && i >= 6) {
      current = 'other';
    }

    sections[current].push(line);
  }

  return sections;
}

function isFalsePositiveMatch(skillId: string, fullText: string, matchIndex: number, matchedText: string): boolean {
  const before = fullText.slice(Math.max(0, matchIndex - 30), matchIndex);
  const after = fullText.slice(matchIndex + matchedText.length, matchIndex + matchedText.length + 25);

  if (skillId === 'react') {
    if (/^\s*-?\s*Native\b/i.test(after)) {
      return true;
    }
  }

  if (skillId === 'c_lang' && matchedText === 'C') {
    if (/^\s*\./.test(after)) return true;
    if (/(?:Section|Option|Grade|Part|Track|Appendix|Vitamin|Class|Plan|Type|Series)\s+$/i.test(before)) {
      return true;
    }
    // Reject middle initials like "John C Doe"
    if (/[A-Z][a-z]+\s+$/.test(before) && /^\s+[A-Z][a-z]+/.test(after)) {
      return true;
    }
    // Require list/technical punctuation or programming context for bare 'C'
    const hasTechNeighbor =
      /(?:^|[,/:(•-]\s*|in\s+|with\s+|using\s+|languages?:\s*)$/i.test(before) ||
      /^(?:\s*[,/)]|\s+(?:programming|language|and\s+C\+\+))/i.test(after);
    if (!hasTechNeighbor) return true;
  }

  if (skillId === 'go' && matchedText === 'Go') {
    const hasTechNeighbor =
      /(?:^|[,/:(•-]\s*|in\s+|with\s+|using\s+|languages?:\s*)$/i.test(before) ||
      /^(?:\s*[,/)]|\s+(?:programming|language|backend|services?|APIs?))/i.test(after);
    if (!hasTechNeighbor) return true;
  }

  if (skillId === 'html' && /^5\b/.test(after.trim())) {
    return true;
  }

  if (skillId === 'apis' && /(?:REST|RESTful|GraphQL|Flask)\s+$/i.test(before)) {
    return true;
  }

  return false;
}

export function findSkillOccurrencesInText(text: string): SkillOccurrence[] {
  const normalized = normalizeWhitespace(text);
  if (!normalized) return [];

  const lines = splitLines(normalized);
  const results: SkillOccurrence[] = [];

  for (const skill of SKILL_TAXONOMY) {
    const termsToCheck: { term: string; stage: 'exact' | 'alias' }[] = [
      { term: skill.canonicalName, stage: 'exact' },
      ...skill.aliases.map((alias) => ({ term: alias, stage: 'alias' as const })),
    ];

    let totalCount = 0;
    let bestTerm = '';
    let bestStage: 'exact' | 'alias' = 'exact';
    const snippetSet = new Set<string>();

    for (const { term, stage } of termsToCheck) {
      const caseSensitive = CASE_SENSITIVE_TERMS.has(term);
      const regex = buildTechTermRegex(term, caseSensitive);
      const matches = Array.from(normalized.matchAll(regex));

      for (const m of matches) {
        const idx = m.index ?? 0;
        const matchedText = m[0];
        if (isFalsePositiveMatch(skill.id, normalized, idx, matchedText)) {
          continue;
        }
        totalCount += 1;
        if (!bestTerm || (stage === 'exact' && bestStage === 'alias')) {
          bestTerm = matchedText;
          bestStage = stage;
        }
      }
    }

    if (totalCount > 0) {
      for (const line of lines) {
        for (const { term } of termsToCheck) {
          const caseSensitive = CASE_SENSITIVE_TERMS.has(term);
          const regex = buildTechTermRegex(term, caseSensitive);
          const lineMatches = Array.from(line.matchAll(regex));
          const validOnLine = lineMatches.some(
            (m) => !isFalsePositiveMatch(skill.id, line, m.index ?? 0, m[0]),
          );
          if (validOnLine) {
            snippetSet.add(cleanBulletPrefix(line));
            break;
          }
        }
        if (snippetSet.size >= 4) break;
      }

      results.push({
        skill,
        matchedTerm: bestTerm,
        matchStage: bestStage,
        count: totalCount,
        snippets: Array.from(snippetSet),
      });
    }
  }

  return results;
}
