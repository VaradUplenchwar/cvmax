import {
  ApplyClassification,
  CoverageBreakdown,
  MatchResult,
  ScoreCategory,
} from '../types';

export function computeWeightedMatchScore(matches: MatchResult[]): {
  matchScore: number;
  totalWeight: number;
  earnedWeight: number;
} {
  if (matches.length === 0) {
    return { matchScore: 0, totalWeight: 0, earnedWeight: 0 };
  }

  const totalWeight = matches.reduce((sum, m) => sum + m.requirement.weight, 0);
  const earnedWeight = matches.reduce((sum, m) => sum + m.earnedWeight, 0);

  if (totalWeight <= 0) {
    return { matchScore: 0, totalWeight: 0, earnedWeight: 0 };
  }

  const rawPercentage = (earnedWeight / totalWeight) * 100;
  const clamped = Math.max(0, Math.min(100, Math.round(rawPercentage)));

  return {
    matchScore: clamped,
    totalWeight: Number(totalWeight.toFixed(2)),
    earnedWeight: Number(earnedWeight.toFixed(2)),
  };
}

export function classifyScoreCategory(score: number): ScoreCategory {
  if (score >= 85) return 'Excellent alignment';
  if (score >= 70) return 'Strong alignment';
  if (score >= 55) return 'Moderate alignment';
  if (score >= 40) return 'Partial alignment';
  return 'Low alignment';
}

export function computeCoverageBreakdown(matches: MatchResult[]): CoverageBreakdown {
  const calc = (subset: MatchResult[]) => {
    const total = subset.length;
    const matched = subset.filter((m) => m.status === 'matched').length;
    const partial = subset.filter((m) => m.status === 'partial').length;
    const weightedTotal = subset.reduce((s, m) => s + m.requirement.weight, 0);
    const weightedEarned = subset.reduce((s, m) => s + m.earnedWeight, 0);
    const percentage =
      weightedTotal > 0 ? Math.round((weightedEarned / weightedTotal) * 100) : 0;
    return { matched, partial, total, percentage };
  };

  return {
    required: calc(matches.filter((m) => m.requirement.priority === 'required')),
    preferred: calc(
      matches.filter(
        (m) => m.requirement.priority === 'preferred' || m.requirement.priority === 'bonus',
      ),
    ),
    technical: calc(
      matches.filter(
        (m) =>
          m.requirement.kind === 'technical_skill' || m.requirement.kind === 'tool',
      ),
    ),
    experienceEducation: calc(
      matches.filter(
        (m) =>
          m.requirement.kind === 'experience' || m.requirement.kind === 'education',
      ),
    ),
  };
}

export function generateScoreInterpretation(
  score: number,
  matches: MatchResult[],
  coverage: CoverageBreakdown,
): string {
  if (matches.length === 0) {
    return 'No specific technical or role requirements could be extracted from the job description. Add more detail to the posting for a meaningful alignment score.';
  }

  const matchedCount = matches.filter((m) => m.status === 'matched').length;
  const missingRequired = matches.filter(
    (m) => m.status === 'missing' && m.requirement.priority === 'required',
  );
  const weakEvidenceMatched = matches.filter(
    (m) => m.status === 'matched' && m.evidence.strength === 'mentioned',
  );

  if (score >= 85) {
    return `Your resume shows excellent alignment (${matchedCount} of ${matches.length} identified requirements matched, ${coverage.required.percentage}% required coverage). Focus on highlighting measurable project outcomes.`;
  }
  if (score >= 70) {
    const gapNote =
      missingRequired.length > 0
        ? `missing ${missingRequired.slice(0, 2).map((m) => m.requirement.label).join(' and ')}`
        : 'a few secondary or preferred items';
    return `Your resume demonstrates strong alignment with this role. You cover most core requirements, with room to strengthen ${gapNote}.`;
  }
  if (score >= 55) {
    const evidenceNote =
      weakEvidenceMatched.length > 0
        ? ` Additionally, ${weakEvidenceMatched.length} matched skill(s) are only listed without project evidence.`
        : '';
    return `Your resume shows moderate alignment (${coverage.required.percentage}% required coverage). Addressing key gaps in ${missingRequired.slice(0, 2).map((m) => m.requirement.label).join(', ') || 'core skills'} would noticeably strengthen your application.${evidenceNote}`;
  }
  if (score >= 40) {
    return `Your resume partially aligns with this role (${matchedCount} matched, ${missingRequired.length} core gaps). Consider tailoring relevant projects before applying or treating this as a stretch role.`;
  }
  return `Your current resume shows low alignment with the extracted requirements (${matchedCount} of ${matches.length} matched). Review the missing core skills and skill gap roadmap before deciding how to tailor or prepare.`;
}

export function buildApplyRecommendation(
  score: number,
  matches: MatchResult[],
  coverage: CoverageBreakdown,
): {
  classification: ApplyClassification;
  summary: string;
  rationale: string;
  encouragement: string;
} {
  const matchedLabels = matches
    .filter((m) => m.status === 'matched')
    .slice(0, 4)
    .map((m) => m.requirement.label);
  const missingLabels = matches
    .filter((m) => m.status === 'missing' && m.requirement.priority === 'required')
    .slice(0, 3)
    .map((m) => m.requirement.label);

  let classification: ApplyClassification;
  let summary: string;

  if (score >= 78 && coverage.required.percentage >= 75) {
    classification = 'Strong match';
    summary = 'Your resume covers most important requirements for this role.';
  } else if (score >= 60 && coverage.required.percentage >= 55) {
    classification = 'Good match';
    summary = 'You satisfy many core requirements and have manageable gaps.';
  } else if (score >= 42) {
    classification = 'Stretch opportunity';
    summary = 'You are missing several requirements, though you bring relevant foundational strengths.';
  } else {
    classification = 'Low alignment';
    summary = 'Your current resume does not yet demonstrate sufficient alignment with this specific role.';
  }

  const matchedPart =
    matchedLabels.length > 0
      ? `Covered strengths include ${matchedLabels.join(', ')}.`
      : 'Very few target requirements were found in the current resume text.';
  const missingPart =
    missingLabels.length > 0
      ? ` Key missing required areas: ${missingLabels.join(', ')}.`
      : ' No major required skill gaps were detected.';

  return {
    classification,
    summary,
    rationale: `${matchedPart}${missingPart}`,
    encouragement:
      'Job descriptions often describe an ideal candidate. Missing a few requirements does not automatically mean you should not apply.',
  };
}
