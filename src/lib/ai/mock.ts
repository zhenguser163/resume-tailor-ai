import {
  ATSAnalysis,
  ChangeLogItem,
  JobAnalysis,
  MatchAnalysis,
  QualityReview,
  ResumeAnalysis,
  RewrittenResume,
  TailorRequestPayload,
} from "@/lib/types/resume";

function unique(items: string[]): string[] {
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

function extractKeywords(text: string, limit = 16): string[] {
  const matches = text.match(/[A-Za-z][A-Za-z0-9+.#-]{1,}|[\u4e00-\u9fa5]{2,8}/g) ?? [];
  return unique(matches).slice(0, limit);
}

function firstMeaningfulLine(text: string): string {
  return (
    text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line.length > 3) ?? ""
  );
}

function extractBulletLikeLines(text: string, limit = 8): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\-•*\d.\s]+/, "").trim())
    .filter((line) => line.length > 6);
  return lines.slice(0, limit);
}

function guessSeniority(text: string): string {
  const lowered = text.toLowerCase();
  if (lowered.includes("senior") || text.includes("高级")) return "Senior";
  if (lowered.includes("lead") || text.includes("负责人")) return "Lead";
  if (lowered.includes("manager") || text.includes("经理")) return "Manager";
  return "Mid-level";
}

export function mockJDAnalysis(input: TailorRequestPayload): JobAnalysis {
  const responsibilities = extractBulletLikeLines(input.jobDescription, 6);
  const keywords = extractKeywords(input.jobDescription, 20);

  return {
    title:
      input.jobTitle?.trim() ||
      firstMeaningfulLine(input.jobDescription) ||
      (input.language === "zh" ? "目标岗位" : "Target Role"),
    coreResponsibilities: responsibilities,
    hardSkills: keywords.slice(0, 10),
    softSkills:
      input.language === "zh"
        ? ["沟通协作", "问题解决", "跨团队合作"]
        : ["Communication", "Problem Solving", "Cross-functional Collaboration"],
    keywords,
    seniority: guessSeniority(input.jobDescription),
    industryContext:
      input.companyName?.trim() ||
      (input.language === "zh" ? "建议补充目标行业背景" : "Suggest adding target industry context"),
  };
}

export function mockResumeAnalysis(input: TailorRequestPayload): ResumeAnalysis {
  const bullets = extractBulletLikeLines(input.resumeText, 8);
  const summary = input.resumeText.trim().slice(0, 220);
  const skills = extractKeywords(input.resumeText, 15);

  return {
    summary,
    skills,
    experiences: bullets.length
      ? [
          {
            company: input.language === "zh" ? "从简历解析" : "Parsed from resume",
            role: input.language === "zh" ? "候选人经历" : "Candidate Experience",
            duration: input.language === "zh" ? "建议补充时间范围" : "Please add date range",
            bullets,
          },
        ]
      : [],
    projects: [],
    education: [],
  };
}

export function mockMatchAnalysis(jd: JobAnalysis, resume: ResumeAnalysis): MatchAnalysis {
  const jdSet = new Set(jd.keywords.map((item) => item.toLowerCase()));
  const resumeLower = resume.skills.map((item) => item.toLowerCase());

  const strong = resume.skills.filter((item) => jdSet.has(item.toLowerCase())).slice(0, 8);
  const missing = jd.keywords
    .filter((item) => !resumeLower.includes(item.toLowerCase()))
    .slice(0, 8);

  const ratio = jd.keywords.length ? strong.length / jd.keywords.length : 0.5;
  const score = Math.round(55 + ratio * 40);

  return {
    score: Math.max(0, Math.min(100, score)),
    strongMatches: strong,
    weakMatches: resume.skills.filter((item) => !jdSet.has(item.toLowerCase())).slice(0, 6),
    missingRequirements: missing,
    optimizationOpportunities:
      missing.length > 0
        ? [
            "将已完成项目中的职责描述与目标 JD 核心职责对齐",
            "在不新增事实前提下补充可量化结果",
            "在摘要与技能区自然纳入高优先级关键词",
          ]
        : ["当前关键词覆盖较好，建议加强成果量化和业务影响表达"],
  };
}

function buildMarkdownResume(resume: ResumeAnalysis, jd: JobAnalysis, language: "zh" | "en"): string {
  const summaryTitle = language === "zh" ? "个人概述" : "Professional Summary";
  const skillTitle = language === "zh" ? "核心技能" : "Core Skills";
  const expTitle = language === "zh" ? "工作经历" : "Experience";
  const notesTitle = language === "zh" ? "建议补充" : "Suggested Additions";

  const experienceText = resume.experiences
    .map((exp) => {
      const bullets = exp.bullets.map((bullet) => `- ${bullet}`).join("\n");
      return `### ${exp.role} | ${exp.company}\n${exp.duration}\n${bullets}`;
    })
    .join("\n\n");

  const notes = [
    language === "zh"
      ? `- 建议补充与“${jd.title}”最相关的 1-2 个可量化成果（如效率提升、成本下降、收入增长）。`
      : `- Add 1-2 quantified outcomes most relevant to "${jd.title}" (efficiency, cost, or revenue impact).`,
    language === "zh"
      ? "- 若有证书、行业工具或方法论经验，建议明确写出。"
      : "- Explicitly list certifications, domain tools, or methodologies if available.",
  ].join("\n");

  return [
    `## ${summaryTitle}`,
    resume.summary || (language === "zh" ? "建议补充个人概述" : "Please add your summary."),
    "",
    `## ${skillTitle}`,
    resume.skills.length ? resume.skills.map((item) => `- ${item}`).join("\n") : "-",
    "",
    `## ${expTitle}`,
    experienceText || "-",
    "",
    `## ${notesTitle}`,
    notes,
  ].join("\n");
}

export function mockRewriteResult(
  input: TailorRequestPayload,
  jd: JobAnalysis,
  resume: ResumeAnalysis,
  match: MatchAnalysis,
): { rewrittenResume: RewrittenResume; changeLog: ChangeLogItem[] } {
  const rewrittenResume: RewrittenResume = {
    summary:
      input.language === "zh"
        ? `聚焦 ${jd.title} 相关能力，基于已有经历强化业务结果表达与关键词匹配。`
        : `Tailored toward ${jd.title} with stronger business impact framing and keyword alignment based on existing facts.`,
    skills: unique([...resume.skills, ...jd.hardSkills.slice(0, 5)]).slice(0, 15),
    experiences: resume.experiences,
    projects: resume.projects,
    education: resume.education,
    fullText: buildMarkdownResume(resume, jd, input.language),
  };

  const changeLog: ChangeLogItem[] = [
    {
      section: input.language === "zh" ? "个人概述" : "Summary",
      before: resume.summary || (input.language === "zh" ? "未明显突出岗位匹配" : "Role fit was not explicit."),
      after: rewrittenResume.summary,
      reason:
        input.language === "zh"
          ? "聚焦目标岗位关键词与业务价值。"
          : "Emphasized target-role keywords and business value.",
    },
    {
      section: input.language === "zh" ? "技能" : "Skills",
      before: resume.skills.join(", "),
      after: rewrittenResume.skills.join(", "),
      reason:
        input.language === "zh"
          ? "保留原有技能并按 JD 相关性重新排序。"
          : "Retained original skills and reordered by JD relevance.",
    },
    {
      section: input.language === "zh" ? "优化建议" : "Optimization Advice",
      before: input.language === "zh" ? "缺少明确建议" : "No explicit guidance",
      after: match.optimizationOpportunities.join("; "),
      reason:
        input.language === "zh"
          ? "补充可执行的改写方向，不新增事实。"
          : "Added actionable rewrite directions without adding facts.",
    },
  ];

  return { rewrittenResume, changeLog };
}

export function mockATSAnalysis(jd: JobAnalysis, rewrittenResume: RewrittenResume): ATSAnalysis {
  const existing = jd.keywords.filter((keyword) =>
    rewrittenResume.fullText.toLowerCase().includes(keyword.toLowerCase()),
  );
  const missing = jd.keywords.filter(
    (keyword) => !rewrittenResume.fullText.toLowerCase().includes(keyword.toLowerCase()),
  );

  return {
    existingKeywords: unique(existing).slice(0, 20),
    missingKeywords: unique(missing).slice(0, 20),
    recommendedKeywords: unique([...missing.slice(0, 8), ...jd.hardSkills.slice(0, 5)]).slice(0, 12),
    keywordUsageAdvice: [
      "将关键词放在与真实经历直接相关的 bullet 中，避免孤立堆砌。",
      "优先覆盖 JD 高频词：摘要、技能栏、最近两段经历至少各出现一次。",
      "同义词可以互补使用，但保持语义一致。",
    ],
  };
}

export function mockQualityReview(
  input: TailorRequestPayload,
  match: MatchAnalysis,
  rewrittenResume: RewrittenResume,
): QualityReview {
  const risks = [] as string[];
  if (!rewrittenResume.experiences.length) {
    risks.push(input.language === "zh" ? "工作经历较少，建议补充时间线与职责细节。" : "Experience details are limited; add timeline and responsibilities.");
  }
  if (match.missingRequirements.length > 0) {
    risks.push(
      input.language === "zh"
        ? "部分 JD 关键要求暂无直接证据，建议在面试中准备可迁移能力证明。"
        : "Some key JD requirements are not evidenced yet; prepare transferable evidence for interviews.",
    );
  }

  return {
    qualityScore: Math.max(65, Math.min(95, match.score + 10)),
    risks,
    truthfulnessWarnings: [
      input.language === "zh"
        ? "请确认所有量化结果来自真实项目数据，避免估算值被误解为事实。"
        : "Verify all quantified outcomes are factual project data, not rough estimates.",
    ],
    finalAdvice: [
      input.language === "zh"
        ? "建议在投递前进行一轮人工校对，重点核对时间线与项目名称。"
        : "Run a final human review before submission, focusing on timeline and project naming consistency.",
      input.language === "zh"
        ? "可根据不同公司版本化调整摘要与技能顺序。"
        : "Create company-specific versions by adjusting summary and skill ordering.",
    ],
  };
}
