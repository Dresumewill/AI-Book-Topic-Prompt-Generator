"use client";

import { useRef, useState } from "react";
import { Button, Card } from "@/components/ui/primitives";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function PromptView({
  topicTitle,
  prompt,
  onChange,
  onRegenerate,
}: {
  topicTitle: string;
  prompt: string;
  onChange: (v: string) => void;
  onRegenerate: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);
  const slug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "book-prompt";

  function copy() {
    const text = ref.current?.value ?? prompt;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  }

  return (
    <Card className="animate-fade-up">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold">{topicTitle}</h3>
      </div>
      <div className="relative overflow-hidden rounded-xl border" style={{ borderColor: "var(--border)" }}>
        <div className="absolute inset-y-0 left-0 w-1.5" style={{ background: "linear-gradient(#1E4D3A,#C9A227)" }} />
        <textarea
          ref={ref}
          value={prompt}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="min-h-[420px] w-full resize-y bg-transparent py-6 pl-6 pr-5 text-sm leading-7 outline-none"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={copy}>{copied ? "✓ Copied" : "Copy prompt"}</Button>
        <Button variant="outline" onClick={() => download(`${slug}.md`, prompt, "text/markdown")}>
          Export .md
        </Button>
        <Button variant="outline" onClick={() => download(`${slug}.txt`, prompt, "text/plain")}>
          Export .txt
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            download(
              `${slug}.html`,
              `<!doctype html><meta charset="utf-8"><title>${topicTitle}</title><pre style="white-space:pre-wrap;font-family:system-ui;max-width:52rem;margin:2rem auto;line-height:1.7">${prompt
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")}</pre>`,
              "text/html"
            )
          }
        >
          Export .html
        </Button>
        <Button variant="ghost" onClick={onRegenerate}>
          ↻ Regenerate
        </Button>
      </div>
      <p className="mt-3 text-xs text-[var(--text-dim)]">
        Edit anything above, then paste into your writing model. DOCX/PDF export can be added server-side — see the README.
      </p>
    </Card>
  );
}
