# AI Book Topic & Prompt Generator

Discover high-demand book topics from live market signals, score the opportunity, and
generate a **publication-ready book-writing prompt** for the exact audience. Built with
Next.js (App Router), TypeScript, Tailwind, and Claude as the intelligence engine.

This is a working foundation for the full platform you spec'd. The **AI layer is real and
runs today**; the **paid-data and multi-model layers are behind clean adapters** you plug
keys into later — no rewrites.

---

## Quick start

```bash
npm install
cp .env.example .env.local        # add your ANTHROPIC_API_KEY
npm run dev                       # http://localhost:3000
```

The only required key is `ANTHROPIC_API_KEY`. Everything else is optional and unlocks more.

> Discovery uses Claude's server-side **web search** tool, which Anthropic bills per use.

---

## What works right now (AI-only, one key)

- **Trend discovery** — Claude + live web search surfaces 8 book-worthy topics per niche,
  each with a hook, target reader, "why now", a 0–100 demand signal, and where the signal shows up.
- **Opportunity analyzer** — per-topic scores (overall, demand, open-field/competition,
  profitability, evergreen, viral) plus concrete monetization angles.
- **Keyword profile** — realistic keyword sets with demand *tiers* and search intent.
- **Prompt generator** — a 13-section, publication-ready prompt (role, titles, positioning,
  full chapter outline, engagement elements, SEO/KDP metadata, marketing add-ons).
- **Export** — copy, `.md`, `.txt`, `.html`. Editable before you export.
- **Dark/light**, responsive, saved topics/prompts/history (client-side store).

## The honest constraint: hard metrics need paid data

The AI estimates *demand tiers and intent* well, but it cannot produce **exact search volume,
CPC, or keyword difficulty** — those are numbers, not judgments. Here's the real landscape:

- **Google Trends** has no open API. Google's official Trends API launched in 2025 but is still
  **alpha, limited to a handful of approved testers**, with general availability roughly a year out.
  `pytrends` is archived and unreliable for production.
- **Volume / CPC / competition / Amazon data** comes from paid providers.

**Recommended single integration: [DataForSEO](https://dataforseo.com)** — pay-as-you-go,
covers search volume + CPC + competition (Google Ads & Bing Ads), a Trends alternative, and
Amazon data through one account. It bills linearly instead of forcing Ahrefs/Semrush subscription
tiers. (Verify current per-endpoint pricing on their site before committing.)

The keyword service is already built around this: `src/services/keywords.ts` has a
`dataForSeoSource` adapter with `isConfigured()` and a `fetch()` stub. Add
`DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD`, implement the fetch, and the app automatically
prefers real data — falling back to AI estimates if a call fails. **No UI changes needed.**

## Choose-your-model

`src/lib/ai-providers.ts` is a provider registry. **Claude is fully implemented.** OpenAI,
Gemini, and Grok are stubs that report "not configured" until you add a key and implement their
`complete()` adapter. The UI model picker already routes through it; `getProvider()` falls back
to Claude when a chosen provider isn't ready.

---

## Architecture

```
src/
  app/
    api/discover|analyze|prompt/route.ts   # server routes — keys stay server-side
    page.tsx                               # dashboard: discover → analyze → generate
    layout.tsx, providers.tsx, globals.css
  services/                                # the intelligence
    trends.ts       opportunity.ts
    keywords.ts     prompt.ts
  lib/
    anthropic.ts        # low-level Claude call + JSON extractors
    ai-providers.ts     # multi-model registry (Claude live, others stubbed)
  components/  ui/ topics/ prompts/  ThemeToggle
  store/       useAppStore.ts        # zustand + persist
  types/       constants/
prisma/schema.prisma                 # Phase 3 persistence
```

**Security:** every AI call runs in an API route. Keys are read from server env only and
never reach the browser — matching the spec's secure-key requirement (the previous single-file
prototype called the API keylessly from the client; this doesn't).

---

## Roadmap to the full spec

**Phase 1 — Core loop (done):** discovery, scoring, keywords, prompt, export, dark/light.

**Phase 2 — Real data:** implement `dataForSeoSource.fetch()`; add difficulty/CPC/volume to
`TopicCard` and a keyword table with `recharts`. Optionally add SERP + Amazon endpoints. Layer
in extra signal sources (YouTube Data API, Reddit API, Bing Search) behind the same
`KeywordDataSource`-style interface.

**Phase 3 — Accounts & dashboards:** enable Prisma + NextAuth (`schema.prisma` is ready), move
saved topics/prompts/history server-side, add the search-history and prompt-library views.

**Phase 4 — Content expansion & richer export:** chapter drafting, blog/landing/email
generators (new services + routes reusing the provider layer), and server-side **DOCX/PDF**
export (`docx`, `pdfkit`) so it plugs into your existing DOCX → cover → Selar workflow.

---

## Notes

- Demand scores are directional signals, not exact volume — the footer says so in-app, on purpose.
- `next build` is untested in the environment this was generated in; run it locally and adjust
  dependency versions as needed. It's structured to run with `npm install && npm run dev`.
