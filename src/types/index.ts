export type SkillCategory =
  | 'programming_language'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'devops_cloud'
  | 'computer_science'
  | 'ai_data'
  | 'tools'
  | 'soft_skill';

export interface Skill {
  id: string;
  canonicalName: string;
  category: SkillCategory;
  aliases: string[];
  /** Related skills for partial match credit (never full credit) */
  relatedIds?: string[];
  /** Short explanation of why this skill matters in practice */
  summary: string;
}

export type RequirementPriority = 'required' | 'preferred' | 'bonus';

export type RequirementKind =
  | 'technical_skill'
  | 'tool'
  | 'education'
  | 'experience'
  | 'responsibility'
  | 'soft_skill';

export interface Requirement {
  id: string;
  label: string;
  rawText: string;
  canonicalSkillId?: string;
  category?: SkillCategory;
  priority: RequirementPriority;
  kind: RequirementKind;
  /** Weight from 1 to 5 (plus emphasis boost up to 6) */
  weight: number;
  baseWeight: number;
  mentionCount: number;
  importanceReason: string;
}

export type EvidenceStrength = 'none' | 'mentioned' | 'demonstrated' | 'strongly_demonstrated';

export interface Evidence {
  strength: EvidenceStrength;
  matchedTerm: string;
  matchStage: 'exact' | 'alias' | 'contextual' | 'partial_related' | 'none';
  snippets: string[];
  sectionHints: string[];
  explanation: string;
}

export type MatchStatus = 'matched' | 'partial' | 'missing';

export interface MatchResult {
  requirement: Requirement;
  status: MatchStatus;
  /** 1 for matched, 0.45 for partial, 0 for missing */
  creditRatio: number;
  earnedWeight: number;
  evidence: Evidence;
  partialReason?: string;
  whyItMatters?: string;
}

export type ResumeSourceType = 'pdf' | 'docx' | 'txt' | 'pasted' | 'sample';

export interface Resume {
  id: string;
  fileName: string;
  fileSizeBytes?: number;
  sourceType: ResumeSourceType;
  rawText: string;
  normalizedText: string;
  detectedSections: ResumeSections;
  updatedAt: string;
}

export interface ResumeSections {
  contact: string[];
  summary: string[];
  education: string[];
  skills: string[];
  experience: string[];
  projects: string[];
  certifications: string[];
  other: string[];
}

export type ExperienceLevel =
  | 'internship'
  | 'entry'
  | 'mid'
  | 'senior'
  | 'unspecified';

export interface JobDescription {
  id: string;
  title: string;
  company?: string;
  location?: string;
  experienceLevel: ExperienceLevel;
  rawText: string;
}

export type ScoreCategory =
  | 'Excellent alignment'
  | 'Strong alignment'
  | 'Moderate alignment'
  | 'Partial alignment'
  | 'Low alignment';

export type ApplyClassification =
  | 'Strong match'
  | 'Good match'
  | 'Stretch opportunity'
  | 'Low alignment';

export interface CoverageBreakdown {
  required: { matched: number; partial: number; total: number; percentage: number };
  preferred: { matched: number; partial: number; total: number; percentage: number };
  technical: { matched: number; partial: number; total: number; percentage: number };
  experienceEducation: { matched: number; partial: number; total: number; percentage: number };
}

export type RecommendationTier = 'priority_1' | 'priority_2' | 'priority_3';

export interface Recommendation {
  id: string;
  tier: RecommendationTier;
  title: string;
  detail: string;
  actionType: 'clarify_skill' | 'add_evidence' | 'tailor_section' | 'presentation';
  relatedSkill?: string;
}

export interface BulletSuggestion {
  id: string;
  original: string;
  improved: string;
  reason: string;
}

export interface TailoringAdvice {
  id: string;
  section: string;
  suggestion: string;
}

export interface RoadmapStep {
  skillId: string;
  skillName: string;
  priority: 'High' | 'Medium';
  whyItMatters: string;
  learningOrder: string[];
  practiceProject: string;
}

export interface ResumeQualityCheck {
  id: string;
  label: string;
  passed: boolean;
  note: string;
  severity: 'good' | 'warning' | 'info';
}

export interface ResumeQualityReport {
  score: number;
  label: 'Strong' | 'Solid' | 'Needs polish' | 'Incomplete';
  wordCount: number;
  bulletCount: number;
  weakBulletCount: number;
  actionVerbRatio: number;
  checks: ResumeQualityCheck[];
  strengths: string[];
  improvements: string[];
}

export interface AnalysisResult {
  id: string;
  name: string;
  createdAt: string;
  isSample?: boolean;
  resumeSummary: {
    fileName: string;
    sourceType: ResumeSourceType;
    wordCount: number;
    rawText: string;
  };
  job: JobDescription;
  matchScore: number;
  scoreCategory: ScoreCategory;
  scoreInterpretation: string;
  totalWeight: number;
  earnedWeight: number;
  matches: MatchResult[];
  matchedRequirements: MatchResult[];
  partialRequirements: MatchResult[];
  missingRequirements: MatchResult[];
  coverage: CoverageBreakdown;
  shouldApply: {
    classification: ApplyClassification;
    summary: string;
    rationale: string;
    encouragement: string;
  };
  recommendations: Recommendation[];
  bulletImprovements: BulletSuggestion[];
  tailoringAdvice: TailoringAdvice[];
  roadmap: RoadmapStep[];
  resumeQuality: ResumeQualityReport;
  detectedResumeSkills: {
    skillId: string;
    canonicalName: string;
    category: SkillCategory;
    evidenceStrength: EvidenceStrength;
  }[];
}

export interface SavedAnalysisRecord {
  id: string;
  name: string;
  createdAt: string;
  result: AnalysisResult;
}
