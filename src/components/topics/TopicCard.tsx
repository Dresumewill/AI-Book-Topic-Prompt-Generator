"use client";

import type { BookTopic } from "@/types";
import { Badge, Button, Card, HeatBar, ScoreRing, Spinner } from "@/components/ui/primitives";

export function TopicCard({
  topic,
  onAnalyze,
  onGenerate,
  onSave,
  analyzing,
  saved,
}: {
  topic: BookTopic;
  onAnalyze: () => void;
  onGenerate: () => void;
  onSave: () => void;
  analyzing: boolean;
  saved: boolean;
}) {
  return (
    <Card className="animate-fade-up">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl font-semibold leading-tight">{topic.topic}</h3>
        <Badge tone="gold">{topic.heat} demand</Badge>
      </div>

      {topic.angle && <p className="mt-1.5 text-sm italic text-[var(--text-dim)]">&ldquo;{topic.angle}&rdquo;</p>}

      <div className="mt-3 space-y-1 text-[13px] text-[var(--text-dim)]">
        {topic.audience && (
          <p>
            <span className="font-semibold text-[var(--accent)]">Reader:</span> {topic.audience}
          </p>
        )}
        {topic.whyTrending && (
          <p>
            <span className="font-semibold text-[var(--accent)]">Why now:</span> {topic.whyTrending}
          </p>
        )}
      </div>

      {topic.sources && topic.sources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {topic.sources.map((s) => (
            <Badge key={s}>{s}</Badge>
          ))}
        </div>
      )}

      <div className="mt-4">
        <HeatBar value={topic.heat} />
      </div>

      {topic.scores && (
        <div className="mt-5 flex flex-wrap justify-between gap-2 border-t pt-4">
          <ScoreRing value={topic.scores.overall} label="Overall" />
          <ScoreRing value={topic.scores.marketDemand} label="Demand" />
          <ScoreRing value={topic.scores.competition} label="Open field" />
          <ScoreRing value={topic.scores.profitability} label="Profit" />
          <ScoreRing value={topic.scores.evergreen} label="Evergreen" />
        </div>
      )}

      {topic.monetization && topic.monetization.length > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-dim)]">
            Monetization
          </p>
          <div className="flex flex-wrap gap-1.5">
            {topic.monetization.map((m) => (
              <Badge key={m} tone="green">
                {m}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {!topic.scores &&
          (analyzing ? (
            <Spinner label="Analyzing…" />
          ) : (
            <Button variant="outline" onClick={onAnalyze}>
              Analyze opportunity
            </Button>
          ))}
        <Button onClick={onGenerate}>Generate book prompt →</Button>
        <Button variant="ghost" onClick={onSave}>
          {saved ? "★ Saved" : "☆ Save"}
        </Button>
      </div>
    </Card>
  );
}
