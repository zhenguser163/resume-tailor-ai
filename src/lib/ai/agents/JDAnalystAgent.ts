import { generateJsonWithModel, isMockModeEnabled } from "@/lib/ai/client";
import { mockJDAnalysis } from "@/lib/ai/mock";
import { jdAnalystSystemPrompt } from "@/lib/ai/prompts/jdAnalystPrompt";
import { JobAnalysis, TailorRequestPayload } from "@/lib/types/resume";

interface JDAnalystInput {
  request: TailorRequestPayload;
}

const FALLBACK: JobAnalysis = {
  title: "",
  coreResponsibilities: [],
  hardSkills: [],
  softSkills: [],
  keywords: [],
  seniority: "",
  industryContext: "",
};

function normalize(value: Partial<JobAnalysis>): JobAnalysis {
  return {
    title: value.title?.trim() ?? "",
    coreResponsibilities: Array.isArray(value.coreResponsibilities) ? value.coreResponsibilities : [],
    hardSkills: Array.isArray(value.hardSkills) ? value.hardSkills : [],
    softSkills: Array.isArray(value.softSkills) ? value.softSkills : [],
    keywords: Array.isArray(value.keywords) ? value.keywords : [],
    seniority: value.seniority?.trim() ?? "",
    industryContext: value.industryContext?.trim() ?? "",
  };
}

export async function runJDAnalystAgent({ request }: JDAnalystInput): Promise<JobAnalysis> {
  if (isMockModeEnabled()) {
    return mockJDAnalysis(request);
  }

  const userPrompt = `请分析以下 JD 并输出 JSON：\n${JSON.stringify(
    {
      jobTitle: request.jobTitle,
      companyName: request.companyName,
      language: request.language,
      jobDescription: request.jobDescription,
      expectedSchema: {
        title: "string",
        coreResponsibilities: ["string"],
        hardSkills: ["string"],
        softSkills: ["string"],
        keywords: ["string"],
        seniority: "string",
        industryContext: "string",
      },
    },
    null,
    2,
  )}`;

  const result = await generateJsonWithModel<JobAnalysis>({
    systemPrompt: jdAnalystSystemPrompt,
    userPrompt,
    fallback: FALLBACK,
  });

  return normalize(result);
}
