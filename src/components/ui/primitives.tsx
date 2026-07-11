"use client";

import clsx from "clsx";

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" }) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-[var(--gold)] text-[#0f241c] hover:brightness-105 active:translate-y-px",
        variant === "outline" && "border text-[var(--text)] hover:border-[var(--gold)]",
        variant === "ghost" && "text-[var(--text-dim)] hover:text-[var(--text)]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx("rounded-2xl border bg-[var(--surface)] p-5", className)}
      style={{ borderColor: "var(--border)" }}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "gold" | "green" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone === "gold" && "bg-[var(--gold-tint)] text-[var(--gold)]",
        tone === "green" && "bg-[var(--accent-tint)] text-[var(--accent)]",
        tone === "neutral" && "bg-[var(--dim-tint)] text-[var(--text-dim)]"
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-[var(--text-dim)]">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--gold)]" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function HeatBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--dim-tint)]">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: "linear-gradient(90deg,#1E4D3A,#C9A227)" }}
        />
      </div>
      <span className="min-w-[2.5rem] text-right text-xs font-bold text-[var(--gold)]">{value}</span>
    </div>
  );
}

export function ScoreRing({ value, label }: { value: number; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          transform="rotate(-90 32 32)"
        />
        <text x="32" y="37" textAnchor="middle" className="fill-[var(--text)] text-[15px] font-bold">
          {value}
        </text>
      </svg>
      <span className="text-[11px] text-[var(--text-dim)]">{label}</span>
    </div>
  );
}
