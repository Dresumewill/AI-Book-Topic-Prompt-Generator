import "server-only";
import type { BookTopic, PromptOptions } from "@/types";
import { getProvider } from "@/lib/ai-providers";

/**
 * Generate the full, publication-ready book-writing prompt for a topic.
 * The output is a single prompt the user pastes into any LLM to write the book,
 * covering titles, audience, positioning, full chapter outline, engagement
 * elements, SEO/KDP metadata, and marketing.
 */
export async function generatePrompt(topic: BookTopic, options: PromptOptions): Promise<string> {
  const provider = getProvider(options.model);
  const kw = (topic.keywords ?? []).map((k) => k.keyword).slice(0, 8).join(", ");

  return provider.complete({
    maxTokens: 2000,
    system:
      "You are an elite prompt engineer and non-fiction book strategist. You write complete, professional, copy-paste-ready prompts that instruct an AI to write a full, well-structured book. Your prompts are specific to the topic, never generic, and leave nothing ambiguous.",
    user: `Write a complete, professional book-writing prompt I can paste into an AI to write a full book.

BOOK TOPIC: ${topic.topic}
ANGLE: ${topic.angle}
TARGET AUDIENCE: ${topic.audience}
FORMAT: ${options.format}
TARGET LENGTH: ${options.length}
VOICE/TONE: ${options.tone}
${kw ? `RELEVANT KEYWORDS TO WEAVE IN NATURALLY: ${kw}` : ""}
${options.monetize ? "Include guidance for soft calls-to-action and a lead-magnet/offer angle suited to selling the book online." : ""}

Structure the prompt with these clearly labeled sections:
1. ROLE — the expert persona the AI should adopt
2. TITLE & SUBTITLE OPTIONS — 3 strong options
3. PREMISE & CORE PROMISE — the transformation the reader gets
4. TARGET READER PROFILE — who they are, pain points, goals
5. UNIQUE POSITIONING & USP — how it stands apart from existing books
6. FULL CHAPTER OUTLINE — instruct the AI to produce a logical chapter-by-chapter structure with one-line descriptions
7. VOICE, TONE & STYLE
8. LENGTH & FORMAT SPECS
9. ENGAGEMENT ELEMENTS — exercises, checklists, examples, case studies, action steps, takeaways
10. INTRODUCTION & CONCLUSION guidance
11. SEO METADATA & AMAZON KDP DESCRIPTION guidance
12. MARKETING ADD-ONS — landing page, email sequence, and social promotion prompts
13. OUTPUT INSTRUCTIONS — how to deliver the manuscript

Make it specific to this topic and audience. Write it as a direct instruction to the AI ("You are...", "Write..."). Return only the prompt text with clear section headers.`,
  });
}
