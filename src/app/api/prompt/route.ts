import { NextRequest, NextResponse } from "next/server";
import { generatePrompt } from "@/services/prompt";
import type { BookTopic, PromptOptions } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { topic, options } = (await req.json()) as { topic: BookTopic; options: PromptOptions };
    if (!topic?.topic) {
      return NextResponse.json({ error: "A topic is required." }, { status: 400 });
    }
    const prompt = await generatePrompt(topic, options);
    return NextResponse.json({ prompt });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Prompt generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
