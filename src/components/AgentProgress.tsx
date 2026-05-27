"use client";

import { CheckCircle2, CircleDotDashed, Loader2 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AGENT_PROGRESS_STEPS } from "@/lib/types/resume";

interface AgentProgressProps {
  activeStepIndex: number;
  loading: boolean;
}

export function AgentProgress({ activeStepIndex, loading }: AgentProgressProps) {
  return (
    <Card className="border-0 bg-white/90 shadow-lg ring-1 ring-slate-200/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-lg">多 Agent 执行进度</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {AGENT_PROGRESS_STEPS.map((step, index) => {
          const isDone = !loading || index < activeStepIndex;
          const isRunning = loading && index === activeStepIndex;

          return (
            <div key={step.key} className="flex items-center gap-3 rounded-md bg-slate-50 px-3 py-2">
              {isRunning ? (
                <Loader2 className="size-4 animate-spin text-sky-600" />
              ) : isDone ? (
                <CheckCircle2 className="size-4 text-emerald-600" />
              ) : (
                <CircleDotDashed className="size-4 text-slate-400" />
              )}
              <p className="text-sm text-slate-700">{step.label}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
