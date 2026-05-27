import { generateJsonWithModel, isMockModeEnabled } from "@/lib/ai/client";
import { mockATSAnalysis } from "@/lib/ai/mock";
import { atsKeywordSystemPrompt } from "@/lib/ai/prompts/atsKeywordPrompt";
import { ATSAnalysis, JobAnalysis, RewrittenResume } from "@/lib/types/resume";

interface ATSKeywordInput {
  jobAnalysis: JobAnalysis;
  rewrittenResume: RewrittenResume;
}

const FALLBACK: ATSAnalysis = {
  existingKeywords: [],
  missingKeywords: [],
  recommendedKeywords: [],
  keywordUsageAdvice: [],
};

function normalize(value: Partial<ATSAnalysis>): ATSAnalysis {
  return {
    existingKeywords: Array.isArray(value.existingKeywords) ? value.existingKeywords : [],
    missingKeywords: Array.isArray(value.missingKeywords) ? value.missingKeywords : [],
    recommendedKeywords: Array.isArray(value.recommendedKeywords) ? value.recommendedKeywords : [],
    keywordUsageAdvice: Array.isArray(value.keywordUsageAdvice) ? value.keywordUsageAdvice : [],
  };
}

export async function runATSKeywordAgent({
  jobAnalysis,
  rewrittenResume,
}: ATSKeywordInput): Promise<ATSAnalysis> {
  if (isMockModeEnabled()) {
    return mockATSAnalysis(jobAnalysis, rewrittenResume);
  }

  const userPrompt = `生成 ATS 关键词建议并输出 JSON：\n${JSON.stringify(
    {
      jobAnalysis,
      rewrittenResume,
      expectedSchema: {
        existingKeywords: ["string"],
        missingKeywords: ["string"],
        recommendedKeywords: ["string"],
        keywordUsageAdvice: ["string"],
      },
    },
    null,
    2,
  )}`;

  const result = await generateJsonWithModel<ATSAnalysis>({
    systemPrompt: atsKeywordSystemPrompt,
    userPrompt,
    fallback: FALLBACK,
  });

  return normalize(result);
}
