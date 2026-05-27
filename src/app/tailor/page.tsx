"use client";

import { useEffect, useMemo, useState } from "react";

import { AgentProgress } from "@/components/AgentProgress";
import { ResumeInputForm } from "@/components/ResumeInputForm";
import { TailorResult } from "@/components/TailorResult";
import { AGENT_PROGRESS_STEPS, TailorRequestPayload, TailorResult as TailorResultType } from "@/lib/types/resume";

export default function TailorPage() {
  const [loading, setLoading] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [result, setResult] = useState<TailorResultType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [latestRequest, setLatestRequest] = useState<TailorRequestPayload | null>(null);

  useEffect(() => {
    if (!loading) {
      return;
    }

    setActiveStepIndex(0);
    const timer = setInterval(() => {
      setActiveStepIndex((prev) => Math.min(prev + 1, AGENT_PROGRESS_STEPS.length - 1));
    }, 1200);

    return () => clearInterval(timer);
  }, [loading]);

  const handleSubmit = async (payload: TailorRequestPayload) => {
    if (!payload.resumeText || !payload.jobDescription) {
      setError("原始简历和岗位 JD 不能为空。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setLatestRequest(payload);

    try {
      const response = await fetch("/api/tailor-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const message =
          typeof data?.message === "string"
            ? data.message
            : typeof data?.error === "string"
              ? data.error
              : "请求失败，请稍后重试。";
        setError(message);
        return;
      }

      setResult(data as TailorResultType);
      setActiveStepIndex(AGENT_PROGRESS_STEPS.length - 1);
    } catch {
      setError("网络异常，请稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  const pageSubTitle = useMemo(
    () =>
      "通过多 Agent 协作完成 JD 拆解、匹配分析、ATS 优化与简历重写。严格遵循“不可编造事实”原则。",
    [],
  );

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.15),transparent_45%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-8 md:px-8">
      <section className="mx-auto max-w-7xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Resume Tailor AI</h1>
          <p className="max-w-3xl text-sm text-slate-600 md:text-base">{pageSubTitle}</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-6">
            <ResumeInputForm loading={loading} onSubmit={handleSubmit} />
            <AgentProgress loading={loading} activeStepIndex={activeStepIndex} />
          </div>

          <TailorResult
            loading={loading}
            result={result}
            error={error}
            jobTitle={latestRequest?.jobTitle}
          />
        </div>
      </section>
    </main>
  );
}
