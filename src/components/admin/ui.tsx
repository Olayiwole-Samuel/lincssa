import type { ComponentProps, ReactNode } from "react";

/** Shared admin form and layout primitives. Plain, accessible, and consistent with the public site's tokens. */

export const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30";

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea rows={5} {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-surface p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && <h2 className="text-base font-bold tracking-tight">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-surface-muted text-ink-muted",
  green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  gold: "bg-gold-tint text-gold",
  crimson: "bg-crimson-tint text-crimson",
} as const;

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeTones[tone]}`}>{children}</span>;
}

export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-deep disabled:opacity-60",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold transition hover:bg-surface-muted disabled:opacity-60",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-crimson transition hover:bg-crimson-tint disabled:opacity-60",
};

export function Notice({ tone = "gold", children }: { tone?: "gold" | "crimson" | "green"; children: ReactNode }) {
  const tones = {
    gold: "border-gold/30 bg-gold-tint",
    crimson: "border-crimson/30 bg-crimson-tint text-crimson",
    green: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  };
  return <div role="status" className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}

export function LoadingBlock() {
  return (
    <div aria-busy className="animate-pulse space-y-4">
      <div className="h-8 w-56 rounded-lg bg-surface-muted" />
      <div className="h-4 w-80 rounded bg-surface-muted" />
      <div className="h-48 rounded-2xl bg-surface-muted" />
    </div>
  );
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(iso));
}
