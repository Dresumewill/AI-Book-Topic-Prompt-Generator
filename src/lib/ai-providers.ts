import "server-only";
import type { AICompletionRequest, AIModelId, AIProvider } from "@/types";
import { anthropicComplete } from "./anthropic";

// Claude — fully implemented.
const claude: AIProvider = {
  id: "claude",
  label: "Claude (Anthropic)",
  isConfigured: () => Boolean(process.env.ANTHROPIC_API_KEY),
  complete: (req: AICompletionRequest) => anthropicComplete(req),
};

/**
 * Stub factory for providers you can wire up later.
 * Each throws a clear, actionable error until its key + adapter are added.
 * To implement: replace `complete` with a fetch to that provider's endpoint,
 * mapping req.system / req.user to their message format. Web search support
 * varies by provider — gate it behind req.webSearch as needed.
 */
function stub(id: AIModelId, label: string, envKey: string): AIProvider {
  return {
    id,
    label,
    isConfigured: () => Boolean(process.env[envKey]),
    complete: async () => {
      throw new Error(
        `${label} is not wired up yet. Add ${envKey} and implement its adapter in src/lib/ai-providers.ts.`
      );
    },
  };
}

const providers: Record<AIModelId, AIProvider> = {
  claude,
  openai: stub("openai", "GPT (OpenAI)", "OPENAI_API_KEY"),
  gemini: stub("gemini", "Gemini (Google)", "GEMINI_API_KEY"),
  grok: stub("grok", "Grok (xAI)", "XAI_API_KEY"),
};

/** Get a provider, falling back to Claude if the requested one isn't configured. */
export function getProvider(id?: AIModelId): AIProvider {
  const requested = id ? providers[id] : undefined;
  if (requested && requested.isConfigured()) return requested;
  return claude;
}
