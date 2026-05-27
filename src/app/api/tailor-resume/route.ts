import { NextResponse } from "next/server";
import { z } from "zod";

import { runTailorOrchestration } from "@/lib/ai/orchestrator";
import { TailorRequestPayload } from "@/lib/types/resume";

export const runtime = "nodejs";

const requestSchema = z.object({
  resumeText: z.string().trim().min(1, "resumeText is required"),
  jobDescription: z.string().trim().min(1, "jobDescription is required"),
  jobTitle: z.string().trim().optional(),
  companyName: z.string().trim().optional(),
  language: z.enum(["zh", "en"]).default("zh"),
  intensity: z.enum(["light", "medium", "deep"]).default("medium"),
});

function getSafeErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Unexpected error";
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request payload",
          details: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    const payload: TailorRequestPayload = parsed.data;

    const result = await runTailorOrchestration(payload);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("tailor-resume API error", getSafeErrorMessage(error));
    return NextResponse.json(
      {
        error: "Failed to process resume tailoring request",
        message: "AI service is temporarily unavailable. Please try again later.",
      },
      { status: 500 },
    );
  }
}
