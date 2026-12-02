import {
  BulletSuggestion,
  MatchResult,
  Recommendation,
  Resume,
  RoadmapStep,
  TailoringAdvice,
} from '../types';
import { cleanBulletPrefix, hasActionVerb, hasQuantifiedOutcome, splitLines } from './preprocessing';
import { SKILL_BY_ID } from './skillTaxonomy';

const WEAK_STARTERS = /^(?:made|did|worked on|helped with|responsible for|assisted with|involved in|handled|used)\b/i;

const LEARNING_PLAYBOOKS: Record<string, { order: string[]; project: string }> = {
  typescript: {
    order: [
      'Understand static types, interfaces, type narrowing, and union types.',
      'Convert an existing JavaScript utility or React component to TypeScript.',
      'Type async API responses, form state, and React component props cleanly.',
      'Configure strict mode in tsconfig and resolve compiler errors without using any.',
    ],
    project: 'Refactor a small React or Node.js project to strict TypeScript with typed API responses.',
  },
  rest_api: {
    order: [
      'Review HTTP methods (GET, POST, PUT, PATCH, DELETE) and status codes (200, 201, 400, 401, 404, 500).',
      'Design clean resource-based routes and JSON request/response schemas.',
      'Build a CRUD API with input validation and consistent error responses.',
      'Connect a frontend client and handle loading, empty, and error states.',
      'Document endpoints with OpenAPI/Swagger or a Postman collection on GitHub.',
    ],
    project: 'Build a Task Tracker REST API (Express or FastAPI) with validation, tests, and a clean README.',
  },
  testing: {
    order: [
      'Learn the difference between unit, integration, and end-to-end tests.',
      'Write unit tests for pure functions and edge cases using Vitest, Jest, or Pytest.',
      'Test UI components and user interactions with React Testing Library.',
      'Mock network requests cleanly to verify error and loading paths.',
    ],
    project: 'Add a 10-case unit and component test suite to your top portfolio project and run it in CI.',
  },
  docker: {
    order: [
      'Understand images vs containers, layers, and port mapping.',
      'Write a Dockerfile for a frontend or backend app using a multi-stage build.',
      'Use docker-compose to run an app alongside a database locally.',
      'Add a .dockerignore file and verify clean startup from scratch.',
    ],
    project: 'Containerize one existing full-stack or API project with a Dockerfile and docker-compose.yml.',
  },
  ci_cd: {
    order: [
      'Understand automated lint, typecheck, test, and build gates.',
      'Create a .github/workflows/ci.yml pipeline with GitHub Actions.',
      'Configure checks to run automatically on every pull request.',
    ],
    project: 'Add a GitHub Actions workflow to an existing repository that runs tests and builds on every push.',
  },
  postgresql: {
    order: [
      'Review relational tables, primary/foreign keys, and normalization.',
      'Practice SELECT, JOIN, GROUP BY, and aggregate queries.',
      'Learn indexing basics and parameterized queries to prevent SQL injection.',
      'Connect an API service to a Postgres database and run migrations.',
    ],
    project: 'Model a 3-table schema (users, projects, tasks) in PostgreSQL and write CRUD queries.',
  },
  graphql: {
    order: [
      'Understand schemas, queries, mutations, and GraphQL types.',
      'Compare GraphQL fetching patterns with REST endpoints.',
      'Build or consume a small GraphQL API with typed client queries.',
    ],
    project: 'Build a small book or issue explorer consuming a public GraphQL API with pagination.',
  },
  accessibility: {
    order: [
      'Audit semantic HTML landmarks (header, main, nav, button vs div).',
      'Ensure full keyboard navigation, visible focus states, and ARIA labels where needed.',
      'Test contrast ratios and screen-reader labels using browser accessibility devtools.',
    ],
    project: 'Run an accessibility audit on your portfolio project and fix keyboard/contrast issues.',
  },
};

export function generateRecommendations(
  matches: MatchResult[],
  resume: Resume,
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // Priority 1: Missing required skills (up to 3)
  const missingRequired = matches
    .filter((m) => m.status === 'missing' && m.requirement.priority === 'required')
    .slice(0, 3);

  for (const item of missingRequired) {
    recommendations.push({
      id: `rec-p1-miss-${item.requirement.id}`,
      tier: 'priority_1',
      title: `Address missing core requirement: ${item.requirement.label}`,
      detail: `The posting emphasizes ${item.requirement.label} as a core requirement, and it was not found in your resume. If you have built projects or coursework using ${item.requirement.label}, state it explicitly with concrete context; otherwise, prioritize it in your learning plan.`,
      actionType: 'clarify_skill',
      relatedSkill: item.requirement.label,
    });
  }

  // Priority 1: Partial matches where candidate has adjacent experience
  const partials = matches.filter((m) => m.status === 'partial').slice(0, 2);
  for (const item of partials) {
    recommendations.push({
      id: `rec-p1-partial-${item.requirement.id}`,
      tier: 'priority_1',
      title: `Clarify your experience with ${item.requirement.label}`,
      detail: `${item.partialReason ?? ''} If your actual work included ${item.requirement.label}, name it explicitly in the corresponding project or experience bullet so readers do not have to infer it.`,
      actionType: 'clarify_skill',
      relatedSkill: item.requirement.label,
    });
  }

  // Priority 2: Matched skills only "mentioned" in skill list without project evidence
  const mentionedOnly = matches
    .filter((m) => m.status === 'matched' && m.evidence.strength === 'mentioned')
    .slice(0, 3);

  for (const item of mentionedOnly) {
    recommendations.push({
      id: `rec-p2-ev-${item.requirement.id}`,
      tier: 'priority_2',
      title: `Show project evidence for ${item.requirement.label}`,
      detail: `Your resume lists ${item.requirement.label}, but does not clearly show how you applied it. If you have a relevant project or internship task, add a bullet explaining the problem you solved, how ${item.requirement.label} was used, and the outcome.`,
      actionType: 'add_evidence',
      relatedSkill: item.requirement.label,
    });
  }

  // Priority 2: Missing preferred skills
  const missingPreferred = matches
    .filter((m) => m.status === 'missing' && m.requirement.priority === 'preferred')
    .slice(0, 2);
  for (const item of missingPreferred) {
    recommendations.push({
      id: `rec-p2-pref-${item.requirement.id}`,
      tier: 'priority_2',
      title: `Consider highlighting or learning ${item.requirement.label} (Preferred)`,
      detail: `${item.requirement.label} is listed as a preferred qualification. It is not a blocker, but adding genuine experience with it can differentiate your application.`,
      actionType: 'clarify_skill',
      relatedSkill: item.requirement.label,
    });
  }

  // Priority 3: Presentation & structure
  if (resume.detectedSections.projects.length === 0 && resume.detectedSections.experience.length === 0) {
    recommendations.push({
      id: 'rec-p3-sections',
      tier: 'priority_3',
      title: 'Add clear Projects or Experience section headings',
      detail: 'Vitaegrid could not detect distinct Experience or Projects headings. Using clear standard headings helps both human reviewers and automated parsers locate your proof of work quickly.',
      actionType: 'presentation',
    });
  }

  recommendations.push({
    id: 'rec-p3-outcomes',
    tier: 'priority_3',
    title: 'Lead bullets with strong action verbs and real outcomes',
    detail: 'Start experience and project bullets with specific verbs (Built, Designed, Implemented, Optimized) and include real scope or results where accurate, without fabricating numbers.',
    actionType: 'presentation',
  });

  return recommendations;
}

export function generateBulletImprovements(resume: Resume): BulletSuggestion[] {
  const candidateLines = [
    ...resume.detectedSections.experience,
    ...resume.detectedSections.projects,
  ];
  const linesToScan = candidateLines.length > 0 ? candidateLines : splitLines(resume.rawText);
  const hasExplicitBullets = linesToScan.some((line) =>
    /^\s*(?:[•▪◦‣⁃–—*-]|\d+[.)])\s*/.test(line),
  );
  const suggestions: BulletSuggestion[] = [];

  for (const rawLine of linesToScan) {
    const isExplicitBullet = /^\s*(?:[•▪◦‣⁃–—*-]|\d+[.)])\s*/.test(rawLine);
    if (hasExplicitBullets && !isExplicitBullet) continue;

    const cleaned = cleanBulletPrefix(rawLine);
    if (cleaned.length < 18 || cleaned.length > 220) continue;
    // Skip lines that look like job/project headers or date ranges
    if (/\b(?:19|20)\d{2}\b/.test(cleaned) && cleaned.split(/\s+/).length <= 10) continue;
    if (!isExplicitBullet && /\s[—–-]\s/.test(cleaned) && !/[.!?]$/.test(cleaned)) continue;

    const isWeakStarter = WEAK_STARTERS.test(cleaned);
    const missingVerb = !hasActionVerb(cleaned);
    const shortVague = cleaned.split(/\s+/).length <= 9 && !hasQuantifiedOutcome(cleaned);

    if (isWeakStarter || (missingVerb && shortVague)) {
      const improved = rewriteBulletConservatively(cleaned);
      if (improved && improved !== cleaned) {
        suggestions.push({
          id: `bullet-${suggestions.length + 1}`,
          original: cleaned,
          improved,
          reason: isWeakStarter
            ? 'Replaces passive phrasing with a direct engineering action verb while keeping only your stated details.'
            : 'Clarifies technical contribution and prompts for an accurate scope/outcome if available.',
        });
      }
    }

    if (suggestions.length >= 4) break;
  }

  return suggestions;
}

function rewriteBulletConservatively(original: string): string {
  let updated = original.trim().replace(/\.$/, '');

  if (/^made\s+(?:a|an)\s+/i.test(updated)) {
    updated = updated.replace(/^made\s+(?:a|an)\s+/i, 'Developed a ');
  } else if (/^worked on\s+/i.test(updated)) {
    updated = updated.replace(/^worked on\s+/i, 'Contributed to and implemented ');
  } else if (/^helped with\s+/i.test(updated)) {
    updated = updated.replace(/^helped with\s+/i, 'Collaborated on ');
  } else if (/^responsible for\s+/i.test(updated)) {
    updated = updated.replace(/^responsible for\s+/i, 'Owned and delivered ');
  } else if (/^used\s+/i.test(updated)) {
    updated = updated.replace(/^used\s+/i, 'Applied ');
  } else if (/^did\s+/i.test(updated)) {
    updated = updated.replace(/^did\s+/i, 'Executed ');
  } else if (!hasActionVerb(updated)) {
    updated = `Implemented ${updated.charAt(0).toLowerCase()}${updated.slice(1)}`;
  }

  if (!hasQuantifiedOutcome(updated)) {
    updated = `${updated}, [add specific feature scope or measurable result if you have one].`;
  } else {
    updated = `${updated}.`;
  }

  return updated;
}

export function generateTailoringAdvice(
  matches: MatchResult[],
  resume: Resume,
): TailoringAdvice[] {
  const advice: TailoringAdvice[] = [];
  const matchedTech = matches
    .filter((m) => m.status === 'matched' && m.requirement.kind === 'technical_skill')
    .map((m) => m.requirement.label);

  if (matchedTech.length > 0) {
    advice.push({
      id: 'tailor-skills',
      section: 'Skills Section',
      suggestion: `Place your matched core technologies (${matchedTech.slice(0, 5).join(', ')}) near the top of your Technical Skills list so reviewers immediately verify fit.`,
    });
  }

  if (resume.detectedSections.projects.length > 0) {
    advice.push({
      id: 'tailor-projects',
      section: 'Projects Section',
      suggestion:
        'Order your projects so the one demonstrating the most target stack technologies appears first, and make sure the tech stack is named explicitly in the bullet points.',
    });
  }

  if (resume.detectedSections.summary.length === 0) {
    advice.push({
      id: 'tailor-summary',
      section: 'Profile / Summary',
      suggestion:
        'Consider adding a concise 2-line summary aligned with the role title and your strongest verified skills from this job description.',
    });
  } else {
    advice.push({
      id: 'tailor-summary-align',
      section: 'Profile / Summary',
      suggestion:
        'Tailor your opening summary to reflect your genuine experience with the role’s core focus without copying the job posting verbatim.',
    });
  }

  return advice;
}

export function generateSkillGapRoadmap(matches: MatchResult[]): RoadmapStep[] {
  const gaps = matches
    .filter((m) => (m.status === 'missing' || m.status === 'partial') && m.requirement.canonicalSkillId)
    .sort((a, b) => b.requirement.weight - a.requirement.weight)
    .slice(0, 5);

  return gaps.map((gap) => {
    const skillId = gap.requirement.canonicalSkillId!;
    const skill = SKILL_BY_ID[skillId];
    const playbook = LEARNING_PLAYBOOKS[skillId];

    const learningOrder = playbook?.order ?? [
      `Learn the core mental model and fundamentals of ${gap.requirement.label}.`,
      `Follow official documentation or a concise tutorial to build a minimal working example.`,
      `Integrate ${gap.requirement.label} into a small standalone project and handle real edge cases.`,
      `Publish the code on GitHub with clear setup notes and summarize what you built on your resume.`,
    ];

    const practiceProject =
      playbook?.project ??
      `Build a focused mini-project applying ${gap.requirement.label} in a realistic workflow and document it on GitHub.`;

    return {
      skillId,
      skillName: gap.requirement.label,
      priority: gap.requirement.priority === 'required' ? 'High' : 'Medium',
      whyItMatters:
        gap.whyItMatters ??
        skill?.summary ??
        `${gap.requirement.label} is emphasized in the job description.`,
      learningOrder,
      practiceProject,
    };
  });
}
