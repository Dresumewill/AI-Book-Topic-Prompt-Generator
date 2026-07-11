import "server-only";
import type { AICompletionRequest } from "@/types";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-6";

/**
 * Server-side Anthropic call. The API key never leaves the server.
 * Set ANTHROPIC_API_KEY in your environment (.env.local).
 */
export async function anthropicComplete(req: AICompletionRequest): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set. Add it to .env.local.");

  const body: Record<string, unknown> = {
    model: MODEL,
    max_tokens: req.maxTokens ?? 1500,
    system: req.system,
    messages: [{ role: "user", content: req.user }],
  };

  if (req.webSearch) {
    body.tools = [{ type: "web_search_20250305", name: "web_search" }];
  }

  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Anthropic request failed (${res.status}): ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  // Content is a mix of text + tool-use blocks; keep only text.
  return (data.content ?? [])
    .filter((b: { type: string }) => b.type === "text")
    .map((b: { text: string }) => b.text)
    .join("\n")
    .trim();
}

/** Extract a JSON array from a model response, tolerating fences/prose. */
export function extractJsonArray<T = unknown>(text: string): T[] {
  let t = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = t.indexOf("[");
  const end = t.lastIndexOf("]");
  if (start !== -1 && end !== -1 && end > start) t = t.slice(start, end + 1);
  return JSON.parse(t) as T[];
}

/** Extract a JSON object from a model response. */
export function extractJsonObject<T = unknown>(text: string): T {
  let t = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) t = t.slice(start, end + 1);
  return JSON.parse(t) as T;
}
