import "server-only";
import type { KeywordDataSource, KeywordMetrics } from "@/types";
import { getProvider } from "@/lib/ai-providers";
import { extractJsonArray } from "@/lib/anthropic";

/**
 * AI-estimated keyword profile. This gives directional tiers and intent WITHOUT
 * a paid data provider. It does NOT return real search volume or CPC — those are
 * null by design so the UI never presents an invented number as fact.
 */
async function aiEstimateKeywords(topic: string, model?: KeywordMetrics["source"]): Promise<KeywordMetrics[]> {
  const provider = getProvider();
  void model;
  const text = await provider.complete({
    maxTokens: 900,
    system:
      "You are an SEO keyword strategist. You return realistic keyword sets with directional demand tiers and search intent. You never invent precise numbers. Respond with valid JSON only.",
    user: `For a book about "${topic}", return 8 keywords a buyer would search.

For each return an object:
- "keyword": the search phrase
- "volumeTier": one of "low" | "medium" | "high" | "very-high"
- "competition": one of "low" | "medium" | "high"
- "intent": one of "informational" | "commercial" | "transactional" | "navigational"

Mix head terms and long-tail. Respond with ONLY a JSON array of 8 objects.`,
  });

  const raw = extractJsonArray<Partial<KeywordMetrics>>(text);
  return raw
    .filter((k) => k && k.keyword)
    .map((k) => ({
      keyword: String(k.keyword),
      searchVolume: null,
      volumeTier: (k.volumeTier as KeywordMetrics["volumeTier"]) ?? "medium",
      cpc: null,
      competition: (k.competition as KeywordMetrics["competition"]) ?? "medium",
      difficulty: null,
      intent: (k.intent as KeywordMetrics["intent"]) ?? "informational",
      source: "ai-estimate" as const,
    }));
}

/**
 * DataForSEO adapter — the recommended single integration for real volume/CPC/
 * competition (Google Ads + Bing Ads + Trends + Amazon), pay-as-you-go.
 * Fill in the fetch when you add DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD.
 * Endpoint: https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live
 */
export const dataForSeoSource: KeywordDataSource = {
  id: "dataforseo",
  label: "DataForSEO",
  isConfigured: () => Boolean(process.env.DATAFORSEO_LOGIN && process.env.DATAFORSEO_PASSWORD),
  async fetch(keywords, country) {
    void country;
    // TODO: POST to DataForSEO with Basic auth (login:password base64) and map
    // the response to KeywordMetrics with source: "dataforseo".
    throw new Error("DataForSEO not configured. Add credentials and implement fetch() in services/keywords.ts.");
  },
};

/** Public entry point: use the real data source if configured, else AI estimates. */
export async function getKeywordMetrics(topic: string, country?: string): Promise<KeywordMetrics[]> {
  if (dataForSeoSource.isConfigured()) {
    try {
      const seed = await aiEstimateKeywords(topic);
      return await dataForSeoSource.fetch(seed.map((s) => s.keyword), country);
    } catch {
      // Fall back gracefully to AI estimates if the paid call fails.
    }
  }
  return aiEstimateKeywords(topic);
}
