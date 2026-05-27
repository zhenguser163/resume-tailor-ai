import { generateJsonWithModel, isMockModeEnabled } from "@/lib/ai/client";
import { mockRewriteResult } from "@/lib/ai/mock";
import { resumeRewriteSystemPrompt } from "@/lib/ai/prompts/resumeRewritePrompt";
import {
  ChangeLogItem,
  JobAnalysis,
  MatchAnalysis,
  RewrittenResume,
  ResumeAnalysis,
  TailorRequestPayload,
} from "@/lib/types/resume";

interface ResumeRewriteInput {
  request: TailorRequestPayload;
  jobAnalysis: JobAnalysis;
  resumeAnalysis: ResumeAnalysis;
  matchAnalysis: MatchAnalysis;
}

interface ResumeRewriteOutput {
  rewrittenResume: RewrittenResume;
  changeLog: ChangeLogItem[];
}

const FALLBACK: ResumeRewriteOutput = {
  rewrittenResume: {
    summary: "",
    skills: [],
    experiences: [],
    projects: [],
    education: [],
    fullText: "",
  },
  changeLog: [],
};

function normalize(value: Partial<ResumeRewriteOutput>): ResumeRewriteOutput {
  return {
    rewrittenResume: {
      summary: value.rewrittenResume?.summary ?? "",
      skills: Array.isArray(value.rewrittenResume?.skills) ? value.rewrittenResume.skills : [],
      experiences: Array.isArray(value.rewrittenResume?.experiences)
        ? value.rewrittenResume.experiences
        : [],
      projects: Array.isArray(value.rewrittenResume?.projects) ? value.rewrittenResume.projects : [],
      education: Array.isArray(value.rewrittenResume?.education) ? value.rewrittenResume.education : [],
      fullText: value.rewrittenResume?.fullText ?? "",
    },
    changeLog: Array.isArray(value.changeLog) ? value.changeLog : [],
  };
}

export async function runResumeRewriteAgent({
  request,
  jobAnalysis,
  resumeAnalysis,
  matchAnalysis,
}: ResumeRewriteInput): Promise<ResumeRewriteOutput> {
  if (isMockModeEnabled()) {
    return mockRewriteResult(request, jobAnalysis, resumeAnalysis, matchAnalysis);
  }

  const userPrompt = `基于输入重写简历并输出 JSON：\n${JSON.stringify(
    {
      request: {
        language: request.language,
        intensity: request.intensity,
        jobTitle: request.jobTitle,
        companyName: request.companyName,
      },
      originalResumeText: request.resumeText,
      jobAnalysis,
      resumeAnalysis,
      matchAnalysis,
      expectedSchema: {
        rewrittenResume: {
          summary: "string",
          skills: ["string"],
          experiences: [{ company: "string", role: "string", duration: "string", bullets: ["string"] }],
          projects: [{ name: "string", role: "string", duration: "string", bullets: ["string"] }],
          education: [{ school: "string", degree: "string", major: "string", duration: "string" }],
          fullText: "string",
        },
        changeLog: [{ section: "string", before: "string", after: "string", reason: "string" }],
      },
    },
    null,
    2,
  )}`;

  const result = await generateJsonWithModel<ResumeRewriteOutput>({
    systemPrompt: resumeRewriteSystemPrompt,
    userPrompt,
    fallback: FALLBACK,
  });

  return normalize(result);
}
