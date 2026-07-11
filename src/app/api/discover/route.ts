import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { discoverTopics } from "@/services/trends";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({
  niche: z.string().min(2),
  country: z.string().optional(),
  language: z.string().optional(),
  timeRange: z.string().optional(),
  model: z.enum(["claude", "openai", "gemini", "grok"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const topics = await discoverTopics(body);
    if (!topics.length) {
      return NextResponse.json({ error: "No topics returned. Try a different niche." }, { status: 502 });
    }
    return NextResponse.json({ topics });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Discovery failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
