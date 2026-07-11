// ── Core domain types ─────────────────────────────────────────

export type AIModelId = "claude" | "openai" | "gemini" | "grok";

export interface DiscoverFilters {
  niche: string;
  country?: string;
  language?: string;
  timeRange?: string;
  model?: AIModelId;
}

export interface KeywordMetrics {
  keyword: string;
  searchVolume: number | null; // null = AI-estimated tier only (no paid data source)
  volumeTier: "low" | "medium" | "high" | "very-high";
  cpc: number | null;
  competition: "low" | "medium" | "high";
  difficulty: number | null; // 0-100
  intent: "informational" | "commercial" | "transactional" | "navigational";
  source: "ai-estimate" | "dataforseo" | "semrush";
}

export interface OpportunityScores {
  overall: number; // 0-100
  marketDemand: number;
  competition: number; // higher = less competition (better)
  profitability: number;
  evergreen: number;
  viral: number;
}

export interface BookTopic {
  id: string;
  topic: string;
  angle: string;
  audience: string;
  whyTrending: string;
  heat: number; // 0-100 demand signal
  keywords?: KeywordMetrics[];
  scores?: OpportunityScores;
  monetization?: string[];
  sources?: string[]; // where the signal came from
}

export interface PromptOptions {
  format: string;
  length: string;
  tone: string;
  monetize: boolean;
  model: AIModelId;
}

export interface GeneratedPrompt {
  topicId: string;
  topic: string;
  prompt: string;
  createdAt: number;
}

// ── Provider abstraction ──────────────────────────────────────

export interface AICompletionRequest {
  system: string;
  user: string;
  webSearch?: boolean;
  maxTokens?: number;
}

export interface AIProvider {
  id: AIModelId;
  label: string;
  isConfigured(): boolean;
  complete(req: AICompletionRequest): Promise<string>;
}

// ── Keyword data-source adapter ───────────────────────────────

export interface KeywordDataSource {
  id: string;
  label: string;
  isConfigured(): boolean;
  fetch(keywords: string[], country?: string): Promise<KeywordMetrics[]>;
}
