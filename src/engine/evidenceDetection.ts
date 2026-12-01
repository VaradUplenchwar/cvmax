import { Evidence, EvidenceStrength, Resume } from '../types';
import { SkillOccurrence } from './extraction';
import { hasActionVerb, hasQuantifiedOutcome } from './preprocessing';

/**
 * Determines how strongly a skill occurrence is backed by concrete evidence in the resume.
 * Distinguishes between simply listing a keyword in a Skills section vs demonstrating it
 * in Projects or Work Experience with action verbs and outcomes.
 */
export function evaluateSkillEvidence(
  resume: Resume,
  occurrence: SkillOccurrence,
): Evidence {
  const { detectedSections } = resume;
  const experienceLines = new Set(detectedSections.experience);
  const projectLines = new Set(detectedSections.projects);
  const skillLines = new Set(detectedSections.skills);

  const sectionHints = new Set<string>();
  let inExperienceOrProjects = false;
  let hasActionContext = false;
  let hasMetricContext = false;

  for (const snippet of occurrence.snippets) {
    const matchedExp = Array.from(experienceLines).some((line) => line.includes(snippet) || snippet.includes(line));
    const matchedProj = Array.from(projectLines).some((line) => line.includes(snippet) || snippet.includes(line));
    const matchedSkills = Array.from(skillLines).some((line) => line.includes(snippet) || snippet.includes(line));

    if (matchedExp) {
      sectionHints.add('Experience');
      inExperienceOrProjects = true;
    }
    if (matchedProj) {
      sectionHints.add('Projects');
      inExperienceOrProjects = true;
    }
    if (matchedSkills) {
      sectionHints.add('Skills');
    }
    if (!matchedExp && !matchedProj && !matchedSkills) {
      sectionHints.add('Resume body');
    }

    if (hasActionVerb(snippet)) {
      hasActionContext = true;
    }
    if (hasQuantifiedOutcome(snippet)) {
      hasMetricContext = true;
    }
  }

  let strength: EvidenceStrength = 'mentioned';
  let explanation = 'Listed in your resume, but without a project or work bullet showing how you applied it.';

  if (
    inExperienceOrProjects &&
    hasActionContext &&
    (occurrence.count >= 2 || hasMetricContext || sectionHints.size >= 2)
  ) {
    strength = 'strongly_demonstrated';
    explanation = `Demonstrated in ${Array.from(sectionHints).join(' & ')} with concrete action context${hasMetricContext ? ' and measurable details' : ''}.`;
  } else if (inExperienceOrProjects || hasActionContext) {
    strength = 'demonstrated';
    explanation = `Applied in ${Array.from(sectionHints).join(' & ')} rather than only listed as a keyword.`;
  }

  const matchStage =
    strength === 'mentioned'
      ? occurrence.matchStage
      : occurrence.matchStage === 'exact'
        ? 'contextual'
        : 'alias';

  return {
    strength,
    matchedTerm: occurrence.matchedTerm,
    matchStage,
    snippets: occurrence.snippets.slice(0, 3),
    sectionHints: Array.from(sectionHints),
    explanation,
  };
}
