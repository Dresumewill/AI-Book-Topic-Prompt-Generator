export const NICHES = [
  "Make Money Online",
  "AI Tools & Automation",
  "Digital Products & Passive Income",
  "Personal Finance & Investing",
  "Self-Improvement & Productivity",
  "Health, Fitness & Wellness",
  "Side Hustles & Freelancing",
  "Career Skills & Upskilling",
  "Faith & Personal Growth",
  "Relationships & Dating",
  "Parenting & Family",
  "Cooking & Nutrition",
];

export const COUNTRIES = ["Global", "United States", "United Kingdom", "Canada", "Nigeria", "India", "Australia"];
export const LANGUAGES = ["English", "Spanish", "French", "Portuguese", "German"];
export const TIME_RANGES = ["Past 7 days", "Past 30 days", "Past 90 days", "Past 12 months"];

export const FORMATS = ["How-to Guide", "Actionable Playbook", "Workbook", "Short Read", "Comprehensive Manual"];
export const LENGTHS = ["Short (5-15k words)", "Standard (15-30k words)", "In-depth (30k+ words)"];
export const TONES = [
  "Beginner-friendly & action-oriented",
  "Authoritative expert",
  "Conversational & warm",
  "Motivational & bold",
];

export const AI_MODELS: { id: "claude" | "openai" | "gemini" | "grok"; label: string }[] = [
  { id: "claude", label: "Claude (Anthropic)" },
  { id: "openai", label: "GPT (OpenAI)" },
  { id: "gemini", label: "Gemini (Google)" },
  { id: "grok", label: "Grok (xAI)" },
];
