"use client";

import { Check, Clipboard, Download, FileText } from "lucide-react";
import { useMemo, useState } from "react";

import { KeywordBadges } from "@/components/KeywordBadges";
import { ScoreCard } from "@/components/ScoreCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TailorResult as TailorResultType } from "@/lib/types/resume";
import { downloadMarkdownFile } from "@/lib/utils/download";

interface TailorResultProps {
  result: TailorResultType | null;
  loading: boolean;
  error: string | null;
  jobTitle?: string;
}

function renderTextList(items: string[]) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">暂无数据</p>;
  }

  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function buildFallbackMarkdown(result: TailorResultType): string {
  return [
    "## Summary",
    result.rewrittenResume.summary,
    "",
    "## Skills",
    result.rewrittenResume.skills.map((item) => `- ${item}`).join("\n"),
    "",
    "## Experience",
    result.rewrittenResume.experiences
      .map(
        (exp) =>
          `### ${exp.role} | ${exp.company}\n${exp.duration}\n${exp.bullets.map((bullet) => `- ${bullet}`).join("\n")}`,
      )
      .join("\n\n"),
  ].join("\n");
}

export function TailorResult({ result, loading, error, jobTitle }: TailorResultProps) {
  const [copied, setCopied] = useState(false);

  const rewrittenMarkdown = useMemo(() => {
    if (!result) {
      return "";
    }

    return result.rewrittenResume.fullText || buildFallbackMarkdown(result);
  }, [result]);

  const handleCopy = async () => {
    if (!rewrittenMarkdown) return;
    await navigator.clipboard.writeText(rewrittenMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleDownload = () => {
    if (!rewrittenMarkdown) return;
    const baseName = (jobTitle?.trim() || "tailored-resume").replace(/[\\/:*?"<>|\s]+/g, "-");
    downloadMarkdownFile(`${baseName}.md`, rewrittenMarkdown);
  };

  if (loading) {
    return (
      <Card className="border-0 bg-white/90 shadow-lg ring-1 ring-slate-200/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">结果生成中</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">多 Agent 正在协同处理你的请求，请稍候...</CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>生成失败</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!result) {
    return (
      <Card className="border-0 bg-white/90 shadow-lg ring-1 ring-slate-200/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">等待分析</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">提交简历和 JD 后，右侧会展示结构化分析结果。</CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">总览</TabsTrigger>
        <TabsTrigger value="resume">优化简历</TabsTrigger>
        <TabsTrigger value="ats">ATS</TabsTrigger>
        <TabsTrigger value="review">质检</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-4">
        <ScoreCard score={result.matchAnalysis.score} />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">JD 分析</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">岗位：</span>
              {result.jobAnalysis.title || "未识别"}
            </p>
            <p>
              <span className="font-medium">级别：</span>
              {result.jobAnalysis.seniority || "未识别"}
            </p>
            <KeywordBadges title="关键词" items={result.jobAnalysis.keywords} variant="outline" />
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">核心职责</p>
              {renderTextList(result.jobAnalysis.coreResponsibilities)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">匹配分析</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">匹配优势</p>
              {renderTextList(result.matchAnalysis.strongMatches)}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">主要差距</p>
              {renderTextList(result.matchAnalysis.missingRequirements)}
            </div>
            <div className="md:col-span-2">
              <p className="mb-2 text-sm font-medium text-slate-700">优化机会</p>
              {renderTextList(result.matchAnalysis.optimizationOpportunities)}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="resume" className="space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">优化后的简历</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="mr-1 size-4" /> : <Clipboard className="mr-1 size-4" />}
                {copied ? "已复制" : "复制"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="mr-1 size-4" />下载 Markdown
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="max-h-[480px] overflow-auto rounded-md bg-slate-950/95 p-4 text-xs leading-relaxed text-slate-50">
              {rewrittenMarkdown}
            </pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">修改说明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.changeLog.length ? (
              result.changeLog.map((item, index) => (
                <div key={`${item.section}-${index}`} className="rounded-md border border-slate-200 p-3 text-sm">
                  <p className="font-medium text-slate-800">{item.section}</p>
                  <p className="mt-1 text-slate-600">原因：{item.reason}</p>
                  <p className="mt-1 text-slate-500">修改前：{item.before || "-"}</p>
                  <p className="mt-1 text-slate-700">修改后：{item.after || "-"}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">暂无修改说明。</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="ats" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ATS 关键词建议</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <KeywordBadges title="已覆盖关键词" items={result.ats.existingKeywords} />
            <KeywordBadges title="缺失关键词" items={result.ats.missingKeywords} variant="destructive" />
            <KeywordBadges title="推荐关键词" items={result.ats.recommendedKeywords} variant="outline" />
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">关键词使用建议</p>
              {renderTextList(result.ats.keywordUsageAdvice)}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="review" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">质量审查分数：{result.qualityReview.qualityScore}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Alert>
              <FileText className="size-4" />
              <AlertTitle>风险提示</AlertTitle>
              <AlertDescription>{result.qualityReview.risks.join("；") || "暂无明显风险。"}</AlertDescription>
            </Alert>

            <Alert>
              <FileText className="size-4" />
              <AlertTitle>真实性提醒</AlertTitle>
              <AlertDescription>
                {result.qualityReview.truthfulnessWarnings.join("；") || "未发现明显虚构风险。"}
              </AlertDescription>
            </Alert>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">最终建议</p>
              {renderTextList(result.qualityReview.finalAdvice)}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
