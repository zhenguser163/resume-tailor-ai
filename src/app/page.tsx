import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.16),transparent_42%),radial-gradient(circle_at_top_right,rgba(56,189,248,0.16),transparent_38%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-16 md:px-8">
      <section className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center">
        <p className="rounded-full border border-slate-300 bg-white/70 px-4 py-1 text-xs uppercase tracking-[0.16em] text-slate-600">
          AI Resume Optimization
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-6xl">Resume Tailor AI</h1>
        <p className="max-w-2xl text-base text-slate-600 md:text-lg">根据岗位 JD 智能优化简历，输出匹配度分析、ATS 关键词建议和可投递版本。</p>
        <Link href="/tailor">
          <Button size="lg" className="min-w-44 text-base">
            开始优化
          </Button>
        </Link>
      </section>
    </main>
  );
}
