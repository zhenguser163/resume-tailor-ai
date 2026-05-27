export type LanguagePreference = "zh" | "en";
export type OptimizationIntensity = "light" | "medium" | "deep";

export interface TailorRequestPayload {
  resumeText: string;
  jobDescription: string;
  jobTitle?: string;
  companyName?: string;
  language: LanguagePreference;
  intensity: OptimizationIntensity;
}

export interface JobAnalysis {
  title: string;
  coreResponsibilities: string[];
  hardSkills: string[];
  softSkills: string[];
  keywords: string[];
  seniority: string;
  industryContext: string;
}

export interface ResumeExperience {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface ResumeProject {
  name: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface ResumeEducation {
  school: string;
  degree: string;
  major: string;
  duration: string;
}

export interface ResumeAnalysis {
  summary: string;
  skills: string[];
  experiences: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
}

export interface MatchAnalysis {
  score: number;
  strongMatches: string[];
  weakMatches: string[];
  missingRequirements: string[];
  optimizationOpportunities: string[];
}

export interface ATSAnalysis {
  existingKeywords: string[];
  missingKeywords: string[];
  recommendedKeywords: string[];
  keywordUsageAdvice: string[];
}

export interface RewrittenResume {
  summary: string;
  skills: string[];
  experiences: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
  fullText: string;
}

export interface ChangeLogItem {
  section: string;
  before: string;
  after: string;
  reason: string;
}

export interface QualityReview {
  qualityScore: number;
  risks: string[];
  truthfulnessWarnings: string[];
  finalAdvice: string[];
}

export interface TailorResult {
  jobAnalysis: JobAnalysis;
  resumeAnalysis: ResumeAnalysis;
  matchAnalysis: MatchAnalysis;
  ats: ATSAnalysis;
  rewrittenResume: RewrittenResume;
  changeLog: ChangeLogItem[];
  qualityReview: QualityReview;
}

export type AgentKey =
  | "JDAnalystAgent"
  | "ResumeParserAgent"
  | "MatchAnalysisAgent"
  | "ResumeRewriteAgent"
  | "ATSKeywordAgent"
  | "QualityReviewAgent";

export interface AgentProgressItem {
  key: AgentKey;
  label: string;
}

export const AGENT_PROGRESS_STEPS: AgentProgressItem[] = [
  { key: "JDAnalystAgent", label: "JD Analyst 正在分析岗位要求" },
  { key: "ResumeParserAgent", label: "Resume Parser 正在解析简历" },
  { key: "MatchAnalysisAgent", label: "Match Agent 正在计算匹配度" },
  { key: "ResumeRewriteAgent", label: "Rewrite Agent 正在优化简历" },
  { key: "ATSKeywordAgent", label: "ATS Agent 正在补充关键词建议" },
  { key: "QualityReviewAgent", label: "Review Agent 正在检查真实性和质量" },
];

export const DEFAULT_TAILOR_RESULT: TailorResult = {
  jobAnalysis: {
    title: "",
    coreResponsibilities: [],
    hardSkills: [],
    softSkills: [],
    keywords: [],
    seniority: "",
    industryContext: "",
  },
  resumeAnalysis: {
    summary: "",
    skills: [],
    experiences: [],
    projects: [],
    education: [],
  },
  matchAnalysis: {
    score: 0,
    strongMatches: [],
    weakMatches: [],
    missingRequirements: [],
    optimizationOpportunities: [],
  },
  ats: {
    existingKeywords: [],
    missingKeywords: [],
    recommendedKeywords: [],
    keywordUsageAdvice: [],
  },
  rewrittenResume: {
    summary: "",
    skills: [],
    experiences: [],
    projects: [],
    education: [],
    fullText: "",
  },
  changeLog: [],
  qualityReview: {
    qualityScore: 0,
    risks: [],
    truthfulnessWarnings: [],
    finalAdvice: [],
  },
};
