"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { OptimizationIntensity, TailorRequestPayload } from "@/lib/types/resume";

interface ResumeInputFormProps {
  loading: boolean;
  onSubmit: (payload: TailorRequestPayload) => Promise<void>;
}

const DEFAULT_FORM: TailorRequestPayload = {
  resumeText: "",
  jobDescription: "",
  jobTitle: "",
  companyName: "",
  language: "zh",
  intensity: "medium",
};

export function ResumeInputForm({ loading, onSubmit }: ResumeInputFormProps) {
  const [form, setForm] = useState<TailorRequestPayload>(DEFAULT_FORM);

  const handleStart = async () => {
    await onSubmit({
      ...form,
      resumeText: form.resumeText.trim(),
      jobDescription: form.jobDescription.trim(),
      jobTitle: form.jobTitle?.trim(),
      companyName: form.companyName?.trim(),
    });
  };

  return (
    <Card className="border-0 bg-white/90 shadow-lg ring-1 ring-slate-200/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl">输入内容</CardTitle>
        <CardDescription>粘贴你的原始简历和目标岗位 JD，系统将启动多 Agent 协同优化。</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="resumeText">原始简历</Label>
          <Textarea
            id="resumeText"
            placeholder="请粘贴原始简历全文，例如：个人概述、工作经历、项目经历、教育背景、技能证书等。"
            className="min-h-40 resize-y"
            value={form.resumeText}
            onChange={(event) => setForm((prev) => ({ ...prev, resumeText: event.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobDescription">岗位 JD</Label>
          <Textarea
            id="jobDescription"
            placeholder="请粘贴目标岗位 JD，例如岗位职责、任职要求、技能要求、优先条件等。"
            className="min-h-40 resize-y"
            value={form.jobDescription}
            onChange={(event) => setForm((prev) => ({ ...prev, jobDescription: event.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="jobTitle">岗位名称（可选）</Label>
            <Input
              id="jobTitle"
              placeholder="例如：高级产品经理"
              value={form.jobTitle}
              onChange={(event) => setForm((prev) => ({ ...prev, jobTitle: event.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyName">公司名称（可选）</Label>
            <Input
              id="companyName"
              placeholder="例如：字节跳动"
              value={form.companyName}
              onChange={(event) => setForm((prev) => ({ ...prev, companyName: event.target.value }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>语言偏好</Label>
            <Select
              value={form.language}
              onValueChange={(value) => {
                if (!value) return;
                setForm((prev) => ({ ...prev, language: value as "zh" | "en" }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="选择语言" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="zh">中文</SelectItem>
                <SelectItem value="en">英文</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>优化强度</Label>
            <Select
              value={form.intensity}
              onValueChange={(value) => {
                if (!value) return;
                setForm((prev) => ({ ...prev, intensity: value as OptimizationIntensity }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="选择优化强度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">轻度</SelectItem>
                <SelectItem value="medium">中度</SelectItem>
                <SelectItem value="deep">深度</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button className="w-full" size="lg" onClick={handleStart} disabled={loading}>
          {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
          {loading ? "多 Agent 分析中..." : "开始分析"}
        </Button>
      </CardContent>
    </Card>
  );
}
