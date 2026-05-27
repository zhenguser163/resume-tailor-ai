import { runATSKeywordAgent } from "@/lib/ai/agents/ATSKeywordAgent";
import { runJDAnalystAgent } from "@/lib/ai/agents/JDAnalystAgent";
import { runMatchAnalysisAgent } from "@/lib/ai/agents/MatchAnalysisAgent";
import { runQualityReviewAgent } from "@/lib/ai/agents/QualityReviewAgent";
import { runResumeParserAgent } from "@/lib/ai/agents/ResumeParserAgent";
import { runResumeRewriteAgent } from "@/lib/ai/agents/ResumeRewriteAgent";
import { AgentKey, TailorRequestPayload, TailorResult } from "@/lib/types/resume";

interface OrchestratorHooks {
  onAgentStart?: (agent: AgentKey) => void;
  onAgentComplete?: (agent: AgentKey) => void;
}

function markStart(hooks: OrchestratorHooks | undefined, agent: AgentKey): void {
  hooks?.onAgentStart?.(agent);
}

function markComplete(hooks: OrchestratorHooks | undefined, agent: AgentKey): void {
  hooks?.onAgentComplete?.(agent);
}

export async function runTailorOrchestration(
  request: TailorRequestPayload,
  hooks?: OrchestratorHooks,
): Promise<TailorResult> {
  markStart(hooks, "JDAnalystAgent");
  const jobAnalysis = await runJDAnalystAgent({ request });
  markComplete(hooks, "JDAnalystAgent");

  markStart(hooks, "ResumeParserAgent");
  const resumeAnalysis = await runResumeParserAgent({ request });
  markComplete(hooks, "ResumeParserAgent");

  markStart(hooks, "MatchAnalysisAgent");
  const matchAnalysis = await runMatchAnalysisAgent({ jobAnalysis, resumeAnalysis });
  markComplete(hooks, "MatchAnalysisAgent");

  markStart(hooks, "ResumeRewriteAgent");
  const rewriteResult = await runResumeRewriteAgent({
    request,
    jobAnalysis,
    resumeAnalysis,
    matchAnalysis,
  });
  markComplete(hooks, "ResumeRewriteAgent");

  markStart(hooks, "ATSKeywordAgent");
  const ats = await runATSKeywordAgent({
    jobAnalysis,
    rewrittenResume: rewriteResult.rewrittenResume,
  });
  markComplete(hooks, "ATSKeywordAgent");

  markStart(hooks, "QualityReviewAgent");
  const qualityReview = await runQualityReviewAgent({
    request,
    jobAnalysis,
    matchAnalysis,
    rewrittenResume: rewriteResult.rewrittenResume,
    ats,
  });
  markComplete(hooks, "QualityReviewAgent");

  return {
    jobAnalysis,
    resumeAnalysis,
    matchAnalysis,
    ats,
    rewrittenResume: rewriteResult.rewrittenResume,
    changeLog: rewriteResult.changeLog,
    qualityReview,
  };
}
