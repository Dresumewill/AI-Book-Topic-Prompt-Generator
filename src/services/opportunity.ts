import "server-only";
import type { BookTopic, OpportunityScores } from "@/types";
import { getProvider } from "@/lib/ai-providers";
import { extractJsonObject } from "@/lib/anthropic";
import { getKeywordMetrics } from "./keywords";

interface RawAnalysis {
  scores: OpportunityScores;
  monetization: string[];
}

/**
 * Analyze a topic: opportunity scores + monetization angles, and attach a
 * keyword profile. Scores are AI judgments grounded in the topic + web knowledge;
 * they become more accurate once a paid keyword source feeds real metrics in.
 */
export async function analyzeTopic(topic: BookTopic, country?: string): Promise<BookTopic> {
  const provider = getProvider();

  const [analysisText, keywords] = await Promise.all([
    provider.complete({
      maxTokens: 800,
      webSearch: true,
      system:
        "You are a book-market opportunity analyst. You rate commercial potential honestly, penalizing saturated topics. Respond with valid JSON only.",
      user: `Analyze the book opportunity for: "${topic.topic}" (angle: ${topic.angle}; audience: ${topic.audience}).

Return a JSON object:
{
  "scores": {
    "overall": 0-100,
    "marketDemand": 0-100,
    "competition": 0-100,   // higher = LESS competition (a good thing)
    "profitability": 0-100,
    "evergreen": 0-100,
    "viral": 0-100
  },
  "monetization": [ up to 5 short strings: specific ways to monetize beyond the book — courses, affiliates, digital products, etc. ]
}

Respond with ONLY the JSON object.`,
    }),
    getKeywordMetrics(topic.topic, country),
  ]);

  const analysis = safeParse(analysisText);
  return {
    ...topic,
    scores: analysis?.scores ?? fallbackScores(topic.heat),
    monetization: analysis?.monetization ?? [],
    keywords,
  };
}

function safeParse(text: string): RawAnalysis | null {
  try {
    return extractJsonObject<RawAnalysis>(text);
  } catch {
    return null;
  }
}

function fallbackScores(heat: number): OpportunityScores {
  return {
    overall: heat,
    marketDemand: heat,
    competition: 50,
    profitability: 55,
    evergreen: 50,
    viral: Math.min(100, heat + 10),
  };
}
