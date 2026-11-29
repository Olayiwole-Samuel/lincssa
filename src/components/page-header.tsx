export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-10 pt-14 md:pt-20">
      <p className="animate-rise text-xs font-semibold uppercase tracking-[0.18em] text-gold">{eyebrow}</p>
      <h1 style={{ "--d": "80ms" } as React.CSSProperties} className="animate-rise mt-3 max-w-3xl font-display text-[clamp(2rem,7vw,3.75rem)] leading-[1.05] text-balance">{title}</h1>
      {intro && <p style={{ "--d": "160ms" } as React.CSSProperties} className="animate-rise mt-5 max-w-2xl text-lg text-ink-muted text-pretty">{intro}</p>}
    </header>
  );
}
