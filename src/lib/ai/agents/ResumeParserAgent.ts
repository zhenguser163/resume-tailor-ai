import { generateJsonWithModel, isMockModeEnabled } from "@/lib/ai/client";
import { mockResumeAnalysis } from "@/lib/ai/mock";
import { resumeParserSystemPrompt } from "@/lib/ai/prompts/resumeParserPrompt";
import { ResumeAnalysis, TailorRequestPayload } from "@/lib/types/resume";

interface ResumeParserInput {
  request: TailorRequestPayload;
}

const FALLBACK: ResumeAnalysis = {
  summary: "",
  skills: [],
  experiences: [],
  projects: [],
  education: [],
};

function normalize(value: Partial<ResumeAnalysis>): ResumeAnalysis {
  return {
    summary: value.summary?.trim() ?? "",
    skills: Array.isArray(value.skills) ? value.skills : [],
    experiences: Array.isArray(value.experiences) ? value.experiences : [],
    projects: Array.isArray(value.projects) ? value.projects : [],
    education: Array.isArray(value.education) ? value.education : [],
  };
}

export async function runResumeParserAgent({ request }: ResumeParserInput): Promise<ResumeAnalysis> {
  if (isMockModeEnabled()) {
    return mockResumeAnalysis(request);
  }

  const userPrompt = `解析以下简历文本并输出 JSON：\n${JSON.stringify(
    {
      language: request.language,
      resumeText: request.resumeText,
      expectedSchema: {
        summary: "string",
        skills: ["string"],
        experiences: [{ company: "string", role: "string", duration: "string", bullets: ["string"] }],
        projects: [{ name: "string", role: "string", duration: "string", bullets: ["string"] }],
        education: [{ school: "string", degree: "string", major: "string", duration: "string" }],
      },
    },
    null,
    2,
  )}`;

  const result = await generateJsonWithModel<ResumeAnalysis>({
    systemPrompt: resumeParserSystemPrompt,
    userPrompt,
    fallback: FALLBACK,
  });

  return normalize(result);
}
