"use client";

import { useState } from "react";
import { BookOpen, Sparkles } from "lucide-react";
import type { AIModelId, BookTopic, PromptOptions } from "@/types";
import {
  AI_MODELS,
  COUNTRIES,
  FORMATS,
  LENGTHS,
  NICHES,
  TIME_RANGES,
  TONES,
} from "@/constants";
import { useAppStore } from "@/store/useAppStore";
import { Button, Card, Spinner } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TopicCard } from "@/components/topics/TopicCard";
import { PromptView } from "@/components/prompts/PromptView";

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data as T;
}

export default function Dashboard() {
  const [niche, setNiche] = useState("");
  const [custom, setCustom] = useState("");
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [timeRange, setTimeRange] = useState(TIME_RANGES[1]);
  const [model, setModel] = useState<AIModelId>("claude");

  const [format, setFormat] = useState(FORMATS[1]);
  const [length, setLength] = useState(LENGTHS[1]);
  const [tone, setTone] = useState(TONES[0]);
  const [monetize, setMonetize] = useState(true);

  const [topics, setTopics] = useState<BookTopic[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [activeTopic, setActiveTopic] = useState<BookTopic | null>(null);
  const [prompt, setPrompt] = useState("");
  const [forging, setForging] = useState(false);

  const { addHistory, saveTopic, savedTopics } = useAppStore();
  const activeNiche = custom.trim() || niche;

  async function discover() {
    if (!activeNiche) return;
    setError("");
    setLoading(true);
    setTopics([]);
    setActiveTopic(null);
    setPrompt("");
    try {
      const { topics } = await post<{ topics: BookTopic[] }>("/api/discover", {
        niche: activeNiche,
        country,
        timeRange,
        model,
      });
      setTopics(topics);
      addHistory(activeNiche);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function analyze(topic: BookTopic) {
    setAnalyzingId(topic.id);
    try {
      const { topic: analyzed } = await post<{ topic: BookTopic }>("/api/analyze", { topic, country });
      setTopics((prev) => prev.map((t) => (t.id === topic.id ? analyzed : t)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed.");
    } finally {
      setAnalyzingId(null);
    }
  }

  async function generate(topic: BookTopic) {
    setActiveTopic(topic);
    setForging(true);
    setPrompt("");
    const options: PromptOptions = { format, length, tone, monetize, model };
    try {
      const { prompt } = await post<{ prompt: string }>("/api/prompt", { topic, options });
      setPrompt(prompt);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Prompt generation failed.");
    } finally {
      setForging(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <header className="mb-8 flex items-start justify-between gap-4 border-b pb-6" style={{ borderColor: "var(--border)" }}>
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold)]">
            <BookOpen size={14} /> Digital Profit 101
          </div>
          <h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
            AI Book Topic &amp; <span className="italic text-[var(--gold)]">Prompt Generator</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--text-dim)]">
            Discover high-demand book topics from live market signals, score the opportunity, and generate a
            publication-ready writing prompt for your exact audience.
          </p>
        </div>
        <ThemeToggle />
      </header>

      {/* Controls */}
      <Card className="mb-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-dim)]">Choose a market</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {NICHES.map((n) => (
            <button
              key={n}
              onClick={() => {
                setNiche(n);
                setCustom("");
              }}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                niche === n && !custom.trim()
                  ? "border-[var(--gold)] bg-[var(--gold)] text-[#0f241c]"
                  : "text-[var(--text-dim)] hover:border-[var(--gold)]"
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="…or type your own niche (e.g. AI for real estate agents)"
          className="mb-4 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:border-[var(--gold)]"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <Select label="Country" value={country} onChange={setCountry} options={COUNTRIES} />
          <Select label="Time range" value={timeRange} onChange={setTimeRange} options={TIME_RANGES} />
          <Select
            label="AI model"
            value={model}
            onChange={(v) => setModel(v as AIModelId)}
            options={AI_MODELS.map((m) => m.id)}
            display={(v) => AI_MODELS.find((m) => m.id === v)?.label ?? v}
          />
        </div>

        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-semibold text-[var(--gold)]">Book preferences</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Select label="Format" value={format} onChange={setFormat} options={FORMATS} />
            <Select label="Length" value={length} onChange={setLength} options={LENGTHS} />
            <Select label="Tone" value={tone} onChange={setTone} options={TONES} />
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={monetize} onChange={(e) => setMonetize(e.target.checked)} className="h-4 w-4 accent-[var(--gold)]" />
            Build in soft CTAs &amp; a sellable offer angle
          </label>
        </details>

        <div className="mt-5">
          <Button onClick={discover} disabled={!activeNiche || loading}>
            <Sparkles size={16} />
            {loading ? "Scanning live trends…" : "Discover trending topics"}
          </Button>
        </div>
      </Card>

      {error && (
        <div className="mb-6 rounded-xl border border-[var(--gold)] bg-[var(--gold-tint)] px-4 py-3 text-sm text-[var(--gold)]">
          {error}
        </div>
      )}

      {loading && (
        <div className="py-10">
          <Spinner label="Pulling trending, high-demand book topics…" />
        </div>
      )}

      {/* Results */}
      {topics.length > 0 && (
        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          {topics.map((t) => (
            <TopicCard
              key={t.id}
              topic={t}
              analyzing={analyzingId === t.id}
              saved={savedTopics.some((s) => s.id === t.id)}
              onAnalyze={() => analyze(t)}
              onGenerate={() => generate(t)}
              onSave={() => saveTopic(t)}
            />
          ))}
        </section>
      )}

      {/* Prompt */}
      {activeTopic && (
        <section>
          {forging ? (
            <Card>
              <Spinner label="Forging your publication-ready book prompt…" />
            </Card>
          ) : (
            prompt && (
              <PromptView
                topicTitle={activeTopic.topic}
                prompt={prompt}
                onChange={setPrompt}
                onRegenerate={() => generate(activeTopic)}
              />
            )
          )}
        </section>
      )}

      <footer className="mt-16 border-t pt-6 text-xs text-[var(--text-dim)]" style={{ borderColor: "var(--border)" }}>
        Demand scores are AI estimates from live web signals — directional, not exact search volume. Connect a paid
        data source (see README) for real volume, CPC, and difficulty.
      </footer>
    </main>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  display,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  display?: (v: string) => string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-[var(--text-dim)]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border bg-[var(--surface)] px-3 py-2.5 text-sm outline-none focus:border-[var(--gold)]"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {display ? display(o) : o}
          </option>
        ))}
      </select>
    </label>
  );
}
