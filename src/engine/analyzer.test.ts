import { describe, expect, it } from 'vitest';
import { SAMPLE_JOB_DESCRIPTION } from '../data/sampleJobDescription';
import { SAMPLE_RESUME_FILE_NAME, SAMPLE_RESUME_TEXT } from '../data/sampleResume';
import { validateAnalysisInputs } from '../utils/validation';
import { buildResumeModel, runAnalysis } from './analyzer';
import { findSkillOccurrencesInText } from './extraction';
import { extractRequirementsFromJD } from './requirementClassification';

function analyzeTexts(resumeText: string, jdText: string, title = 'Software Engineer') {
  const resume = buildResumeModel({
    fileName: 'test_resume.txt',
    sourceType: 'pasted',
    rawText: resumeText,
  });
  return runAnalysis({
    resume,
    job: {
      id: 'jd-test',
      title,
      experienceLevel: 'entry',
      rawText: jdText,
    },
  });
}

describe('Vitaegrid Analysis Engine', () => {
  it('1. matches exact skills accurately', () => {
    const res = analyzeTexts(
      `Skills\nPython, Docker, Git\nProjects\nBuilt automated data pipelines with Python and Docker.`,
      `Required\n- Strong proficiency in Python\n- Experience with Docker and Git`,
    );

    const matchedIds = res.matchedRequirements.map((m) => m.requirement.canonicalSkillId);
    expect(matchedIds).toContain('python');
    expect(matchedIds).toContain('docker');
    expect(matchedIds).toContain('git');
    expect(res.matchScore).toBe(100);
  });

  it('2. resolves canonical aliases (JS, TS, ReactJS, Postgres, ML, NLP)', () => {
    const res = analyzeTexts(
      `Skills\nJS, TS, ReactJS, Postgres, ML, NLP`,
      `Required\n- JavaScript, TypeScript, React, PostgreSQL, Machine Learning, Natural Language Processing`,
    );

    const matchedIds = res.matchedRequirements.map((m) => m.requirement.canonicalSkillId);
    expect(matchedIds).toEqual(
      expect.arrayContaining([
        'javascript',
        'typescript',
        'react',
        'postgresql',
        'machine_learning',
        'nlp',
      ]),
    );
    expect(res.matchScore).toBe(100);
  });

  it('3. prevents false positives: Java vs JavaScript, React vs React Native, AWS vs Azure, HTML vs HTML5', () => {
    const res = analyzeTexts(
      `Skills\nJavaScript, React Native, AWS, HTML\nProjects\nBuilt mobile UI in React Native and deployed media storage on AWS S3 using JavaScript and HTML.`,
      `Required\n- Java\n- React\n- Azure\n- HTML5`,
    );

    const matchedIds = res.matchedRequirements.map((m) => m.requirement.canonicalSkillId);
    expect(matchedIds).not.toContain('java');
    expect(matchedIds).not.toContain('react');
    expect(matchedIds).not.toContain('azure');
    expect(matchedIds).not.toContain('html5');

    // React Native is only partial for React, HTML is only partial for HTML5
    const partialIds = res.partialRequirements.map((m) => m.requirement.canonicalSkillId);
    expect(partialIds).toContain('react');
    expect(partialIds).toContain('html5');

    // Java and Azure must be completely missing
    const missingIds = res.missingRequirements.map((m) => m.requirement.canonicalSkillId);
    expect(missingIds).toContain('java');
    expect(missingIds).toContain('azure');
  });

  it('4. preserves and distinguishes C, C++, and C# accurately', () => {
    const occCpp = findSkillOccurrencesInText('Experience with C++ and C# systems.');
    const ids = occCpp.map((o) => o.skill.id);
    expect(ids).toContain('cpp');
    expect(ids).toContain('csharp');
    expect(ids).not.toContain('c_lang');

    const res = analyzeTexts(
      `Skills\nC++\nProjects\nBuilt a physics engine in C++.`,
      `Required\n- C#`,
    );
    expect(res.matchedRequirements.map((m) => m.requirement.canonicalSkillId)).not.toContain(
      'csharp',
    );
    expect(res.missingRequirements.map((m) => m.requirement.canonicalSkillId)).toContain('csharp');
  });

  it('5. distinguishes SQL vs NoSQL and SQL vs MySQL', () => {
    const occNoSql = findSkillOccurrencesInText('Worked extensively with NoSQL databases.');
    expect(occNoSql.map((o) => o.skill.id)).toContain('nosql');
    expect(occNoSql.map((o) => o.skill.id)).not.toContain('sql');

    const res = analyzeTexts(
      `Skills\nSQL`,
      `Required\n- MySQL\n- NoSQL`,
    );
    expect(res.matchedRequirements).toHaveLength(0);
    expect(res.missingRequirements.map((m) => m.requirement.canonicalSkillId)).toContain('nosql');
    expect(res.partialRequirements.map((m) => m.requirement.canonicalSkillId)).toContain('mysql');
  });

  it('6. identifies missing skills with clear rationale', () => {
    const res = analyzeTexts(
      `Skills\nHTML, CSS`,
      `Required\n- Kubernetes\n- GraphQL`,
    );
    expect(res.missingRequirements).toHaveLength(2);
    expect(res.matchScore).toBe(0);
    expect(res.missingRequirements[0].whyItMatters).toBeTruthy();
  });

  it('7. weights mandatory/required items higher than preferred/bonus items', () => {
    const reqs = extractRequirementsFromJD(`
      Required Qualifications
      - TypeScript
      Preferred / Nice to Have
      - Docker
      Bonus
      - GraphQL
    `);

    const ts = reqs.find((r) => r.canonicalSkillId === 'typescript');
    const docker = reqs.find((r) => r.canonicalSkillId === 'docker');
    const gql = reqs.find((r) => r.canonicalSkillId === 'graphql');

    expect(ts?.priority).toBe('required');
    expect(docker?.priority).toBe('preferred');
    expect(gql?.priority).toBe('bonus');
    expect((ts?.weight ?? 0)).toBeGreaterThan(docker?.weight ?? 0);
    expect((docker?.weight ?? 0)).toBeGreaterThan(gql?.weight ?? 0);

    // Matching the required item yields a much higher score than matching only the bonus item
    const matchRequiredOnly = analyzeTexts(
      'Skills\nTypeScript',
      `Required\n- TypeScript\nPreferred\n- Docker\nBonus\n- GraphQL`,
    );
    const matchBonusOnly = analyzeTexts(
      'Skills\nGraphQL',
      `Required\n- TypeScript\nPreferred\n- Docker\nBonus\n- GraphQL`,
    );

    expect(matchRequiredOnly.matchScore).toBeGreaterThan(matchBonusOnly.matchScore);
  });

  it('8. deduplicates repeated requirements without inflating requirements list or score', () => {
    const reqs = extractRequirementsFromJD(`
      Required: Python, Python, Python.
      Responsibilities: Write Python scripts and debug Python services.
      Preferred: Docker
    `);
    const pythonReqs = reqs.filter((r) => r.canonicalSkillId === 'python');
    expect(pythonReqs).toHaveLength(1);
    expect(pythonReqs[0].mentionCount).toBeGreaterThanOrEqual(4);
  });

  it('9. detects partial evidence when related backend experience exists for REST API', () => {
    const res = analyzeTexts(
      `Experience\nBackend Intern — Built Express.js and Node.js server routes with MongoDB.`,
      `Required\n- Experience building REST APIs`,
    );

    expect(res.matchedRequirements).toHaveLength(0);
    expect(res.partialRequirements).toHaveLength(1);
    expect(res.partialRequirements[0].requirement.canonicalSkillId).toBe('rest_api');
    expect(res.partialRequirements[0].partialReason).toContain('Node.js');
    expect(res.matchScore).toBeGreaterThan(0);
    expect(res.matchScore).toBeLessThan(100);
  });

  it('10. handles empty resume safely', () => {
    const res = analyzeTexts('', 'Required\n- React\n- TypeScript');
    expect(res.matchScore).toBe(0);
    expect(res.matchedRequirements).toHaveLength(0);
    expect(res.resumeQuality.score).toBeLessThan(40);

    const validation = validateAnalysisInputs('', {
      title: 'Frontend Engineer',
      rawText: 'Required: React and TypeScript with 1+ years experience.',
    });
    expect(validation.valid).toBe(false);
  });

  it('11. handles empty JD safely without NaN', () => {
    const res = analyzeTexts('Skills\nReact, TypeScript', '');
    expect(res.matchScore).toBe(0);
    expect(Number.isNaN(res.matchScore)).toBe(false);
    expect(res.matches).toHaveLength(0);

    const validation = validateAnalysisInputs(SAMPLE_RESUME_TEXT, {
      title: 'Frontend Engineer',
      rawText: '',
    });
    expect(validation.valid).toBe(false);
  });

  it('12. handles non-extractable / empty PDF text safely via validation', () => {
    const validation = validateAnalysisInputs('   \n  ', {
      title: 'Software Engineer',
      rawText: 'Required qualifications: Python, SQL, Git, and unit testing.',
    });
    expect(validation.valid).toBe(false);
    expect(validation.errors[0]).toMatch(/upload a resume|paste your resume/i);
  });

  it('13. computes deterministic weighted score bounded between 0 and 100', () => {
    const resA = analyzeTexts(SAMPLE_RESUME_TEXT, SAMPLE_JOB_DESCRIPTION.rawText);
    const resB = analyzeTexts(SAMPLE_RESUME_TEXT, SAMPLE_JOB_DESCRIPTION.rawText);

    expect(resA.matchScore).toBe(resB.matchScore);
    expect(resA.matchScore).toBeGreaterThanOrEqual(0);
    expect(resA.matchScore).toBeLessThanOrEqual(100);
    const expected = Math.round((resA.earnedWeight / resA.totalWeight) * 100);
    expect(resA.matchScore).toBe(expected);
  });

  it('14. produces honest recommendations and never fabricates metrics in bullet improvements', () => {
    const res = analyzeTexts(SAMPLE_RESUME_TEXT, SAMPLE_JOB_DESCRIPTION.rawText);

    expect(['Strong match', 'Good match', 'Stretch opportunity', 'Low alignment']).toContain(
      res.shouldApply.classification,
    );
    expect(res.shouldApply.encouragement).toContain(
      'Missing a few requirements does not automatically mean you should not apply.',
    );

    // Sample resume has "Made a website using React for campus club events."
    expect(res.bulletImprovements.length).toBeGreaterThan(0);
    const clubBullet = res.bulletImprovements.find((b) => b.original.includes('Made a website'));
    expect(clubBullet).toBeDefined();
    // Ensure project headings are NOT treated as weak bullets
    const headingBullet = res.bulletImprovements.find((b) => b.original.includes('CampusPulse'));
    expect(headingBullet).toBeUndefined();
    // Ensure it uses placeholder rather than inventing fake % numbers
    expect(clubBullet?.improved).toContain('[add specific feature scope or measurable result');
    expect(clubBullet?.improved).not.toMatch(/\b\d+%/);
  });

  it('15. runs sample analysis through the real engine with expected nuanced breakdown', () => {
    const sampleResume = buildResumeModel({
      id: 'sample-resume',
      fileName: SAMPLE_RESUME_FILE_NAME,
      sourceType: 'sample',
      rawText: SAMPLE_RESUME_TEXT,
    });
    const res = runAnalysis({
      resume: sampleResume,
      job: { id: 'sample-job', ...SAMPLE_JOB_DESCRIPTION },
      isSample: true,
    });

    expect(res.isSample).toBe(true);
    expect(res.matchedRequirements.length).toBeGreaterThanOrEqual(5);
    // React should be strongly demonstrated (appears in Experience & Projects with action verbs)
    const reactMatch = res.matchedRequirements.find(
      (m) => m.requirement.canonicalSkillId === 'react',
    );
    expect(reactMatch?.evidence.strength).toBe('strongly_demonstrated');

    // TypeScript should be missing in the sample student resume
    const tsMissing = res.missingRequirements.find(
      (m) => m.requirement.canonicalSkillId === 'typescript',
    );
    expect(tsMissing).toBeDefined();

    // REST API should be partial via Node.js / Express.js
    const restPartial = res.partialRequirements.find(
      (m) => m.requirement.canonicalSkillId === 'rest_api',
    );
    expect(restPartial).toBeDefined();

    // Roadmap capped at <= 5 items
    expect(res.roadmap.length).toBeGreaterThan(0);
    expect(res.roadmap.length).toBeLessThanOrEqual(5);
  });
});
