import { generateJsonWithModel, isMockModeEnabled } from "@/lib/ai/client";
import { mockMatchAnalysis } from "@/lib/ai/mock";
import { matchAnalysisSystemPrompt } from "@/lib/ai/prompts/matchAnalysisPrompt";
import { JobAnalysis, MatchAnalysis, ResumeAnalysis } from "@/lib/types/resume";
import { clampScore } from "@/lib/utils/json";

interface MatchAnalysisInput {
  jobAnalysis: JobAnalysis;
  resumeAnalysis: ResumeAnalysis;
}

const FALLBACK: MatchAnalysis = {
  score: 0,
  strongMatches: [],
  weakMatches: [],
  missingRequirements: [],
  optimizationOpportunities: [],
};

function normalize(value: Partial<MatchAnalysis>): MatchAnalysis {
  return {
    score: clampScore(value.score),
    strongMatches: Array.isArray(value.strongMatches) ? value.strongMatches : [],
    weakMatches: Array.isArray(value.weakMatches) ? value.weakMatches : [],
    missingRequirements: Array.isArray(value.missingRequirements) ? value.missingRequirements : [],
    optimizationOpportunities: Array.isArray(value.optimizationOpportunities)
      ? value.optimizationOpportunities
      : [],
  };
}

export async function runMatchAnalysisAgent({
  jobAnalysis,
  resumeAnalysis,
}: MatchAnalysisInput): Promise<MatchAnalysis> {
  if (isMockModeEnabled()) {
    return mockMatchAnalysis(jobAnalysis, resumeAnalysis);
  }

  const userPrompt = `对比 JD 与简历并输出 JSON：\n${JSON.stringify(
    {
      jobAnalysis,
      resumeAnalysis,
      expectedSchema: {
        score: 0,
        strongMatches: ["string"],
        weakMatches: ["string"],
        missingRequirements: ["string"],
        optimizationOpportunities: ["string"],
      },
    },
    null,
    2,
  )}`;

  const result = await generateJsonWithModel<MatchAnalysis>({
    systemPrompt: matchAnalysisSystemPrompt,
    userPrompt,
    fallback: FALLBACK,
  });

  return normalize(result);
}
