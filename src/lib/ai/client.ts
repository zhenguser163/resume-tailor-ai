import OpenAI from "openai";

import { parsePossiblyWrappedJson } from "@/lib/utils/json";

interface GenerateJsonOptions<T> {
  systemPrompt: string;
  userPrompt: string;
  fallback: T;
  temperature?: number;
}

const DEFAULT_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

let openaiClient: OpenAI | null = null;

export function isMockModeEnabled(): boolean {
  if (process.env.AI_MOCK_MODE === "true") {
    return true;
  }

  return !process.env.OPENAI_API_KEY;
}

function getOpenAIClient(): OpenAI {
  if (openaiClient) {
    return openaiClient;
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OpenAI API key");
  }

  openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || undefined,
  });

  return openaiClient;
}

export async function generateJsonWithModel<T>({
  systemPrompt,
  userPrompt,
  fallback,
  temperature = 0.2,
}: GenerateJsonOptions<T>): Promise<T> {
  const client = getOpenAIClient();

  const messages = [
    { role: "system" as const, content: systemPrompt },
    { role: "user" as const, content: userPrompt },
  ];

  let content = "";

  try {
    const completion = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages,
      temperature,
      response_format: { type: "json_object" },
    });

    content = completion.choices[0]?.message?.content ?? "";
  } catch {
    const completion = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages,
      temperature,
    });

    content = completion.choices[0]?.message?.content ?? "";
  }

  return parsePossiblyWrappedJson<T>(content, fallback);
}
