import { generateJsonWithModel, isMockModeEnabled } from "@/lib/ai/client";
import { mockQualityReview } from "@/lib/ai/mock";
import { qualityReviewSystemPrompt } from "@/lib/ai/prompts/qualityReviewPrompt";
import {
  ATSAnalysis,
  JobAnalysis,
  MatchAnalysis,
  QualityReview,
  RewrittenResume,
  TailorRequestPayload,
} from "@/lib/types/resume";
import { clampScore } from "@/lib/utils/json";

interface QualityReviewInput {
  request: TailorRequestPayload;
  jobAnalysis: JobAnalysis;
  matchAnalysis: MatchAnalysis;
  rewrittenResume: RewrittenResume;
  ats: ATSAnalysis;
}

const FALLBACK: QualityReview = {
  qualityScore: 0,
  risks: [],
  truthfulnessWarnings: [],
  finalAdvice: [],
};

function normalize(value: Partial<QualityReview>): QualityReview {
  return {
    qualityScore: clampScore(value.qualityScore),
    risks: Array.isArray(value.risks) ? value.risks : [],
    truthfulnessWarnings: Array.isArray(value.truthfulnessWarnings) ? value.truthfulnessWarnings : [],
    finalAdvice: Array.isArray(value.finalAdvice) ? value.finalAdvice : [],
  };
}

export async function runQualityReviewAgent({
  request,
  jobAnalysis,
  matchAnalysis,
  rewrittenResume,
  ats,
}: QualityReviewInput): Promise<QualityReview> {
  if (isMockModeEnabled()) {
    return mockQualityReview(request, matchAnalysis, rewrittenResume);
  }

  const userPrompt = `请做最终质检并输出 JSON：\n${JSON.stringify(
    {
      request: {
        language: request.language,
        intensity: request.intensity,
      },
      jobAnalysis,
      matchAnalysis,
      rewrittenResume,
      ats,
      expectedSchema: {
        qualityScore: 0,
        risks: ["string"],
        truthfulnessWarnings: ["string"],
        finalAdvice: ["string"],
      },
    },
    null,
    2,
  )}`;

  const result = await generateJsonWithModel<QualityReview>({
    systemPrompt: qualityReviewSystemPrompt,
    userPrompt,
    fallback: FALLBACK,
  });

  return normalize(result);
}
