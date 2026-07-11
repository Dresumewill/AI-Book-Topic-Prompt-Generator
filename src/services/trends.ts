import "server-only";
import type { BookTopic, DiscoverFilters } from "@/types";
import { getProvider } from "@/lib/ai-providers";
import { extractJsonArray } from "@/lib/anthropic";

interface RawTopic {
  topic: string;
  angle: string;
  audience: string;
  whyTrending: string;
  heat: number;
  sources?: string[];
}

/**
 * Discover trending, high-demand book topics for a niche.
 * Uses live web search to ground the topics in current signals.
 */
export async function discoverTopics(filters: DiscoverFilters): Promise<BookTopic[]> {
  const provider = getProvider(filters.model);
  const today = new Date().toDateString();
  const region = filters.country && filters.country !== "Global" ? ` in ${filters.country}` : "";
  const window = filters.timeRange ? ` (focus on the ${filters.timeRange.toLowerCase()})` : "";

  const text = await provider.complete({
    webSearch: true,
    maxTokens: 1500,
    system:
      "You are a sharp non-fiction book-market analyst. You track what audiences search for and buy right now, and you surface trending topics with strong search demand and clear commercial potential as books. You respond with valid JSON only — no prose, no markdown.",
    user: `Using web search, find 8 currently trending topics in the "${filters.niche}" space${region} that have strong search demand and clear potential as a non-fiction book right now (today is ${today})${window}.

For each topic return an object with:
- "topic": a specific, book-worthy title-level topic (not a broad category)
- "angle": a one-line fresh hook for a book on it
- "audience": the specific target reader
- "whyTrending": one sentence on why it is in demand now
- "heat": integer 0-100 estimating current search/demand intensity
- "sources": array of 1-3 short strings naming where the signal shows up (e.g. "Amazon bestsellers", "Reddit r/...", "YouTube")

Respond with ONLY a JSON array of 8 objects. No prose. No markdown. No code fences.`,
  });

  const raw = extractJsonArray<RawTopic>(text);
  return raw
    .filter((o) => o && o.topic)
    .map((o, i) => ({
      id: `${Date.now()}-${i}`,
      topic: String(o.topic).trim(),
      angle: String(o.angle ?? "").trim(),
      audience: String(o.audience ?? "").trim(),
      whyTrending: String(o.whyTrending ?? "").trim(),
      heat: clamp(o.heat),
      sources: Array.isArray(o.sources) ? o.sources.slice(0, 3).map(String) : [],
    }));
}

function clamp(n: unknown): number {
  const v = parseInt(String(n), 10);
  if (Number.isNaN(v)) return 50;
  return Math.max(0, Math.min(100, v));
}
