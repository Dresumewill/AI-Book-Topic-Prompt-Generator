import { NextRequest, NextResponse } from "next/server";
import { analyzeTopic } from "@/services/opportunity";
import type { BookTopic } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { topic, country } = (await req.json()) as { topic: BookTopic; country?: string };
    if (!topic?.topic) {
      return NextResponse.json({ error: "A topic is required." }, { status: 400 });
    }
    const analyzed = await analyzeTopic(topic, country);
    return NextResponse.json({ topic: analyzed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
