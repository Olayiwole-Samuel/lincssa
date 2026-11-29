import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { displayName, getMilestones, getPerson } from "@/lib/data";

export const metadata: Metadata = {
  title: "History",
  description: "Milestones in the history of LINCSSA and the leaders behind them.",
};

export default async function HistoryPage() {
  const milestones = await getMilestones();
  const withPeople = await Promise.all(
    milestones.map(async (m) => ({
      ...m,
      leaders: (await Promise.all(m.people.map(getPerson))).filter((p) => p !== null),
    })),
  );

  return (
    <>
      <PageHeader
        eyebrow="Our history"
        title="Milestones"
        intro="The projects and firsts that shaped LINCSSA, and the leaders who made them happen."
      />
      <section className="mx-auto max-w-3xl px-5">
        <ol className="relative border-l-2 border-line">
          {withPeople.map((m) => (
            <li key={m.title} className="reveal relative pb-12 pl-8 last:pb-0">
              <span aria-hidden className="absolute -left-[9px] top-2 size-4 rounded-full bg-gold ring-4 ring-paper" />
              {m.session && <p className="text-sm font-semibold text-crimson">{m.session}</p>}
              <h2 className="mt-1 font-display text-2xl font-semibold leading-snug">{m.title}</h2>
              <p className="mt-3 leading-relaxed text-ink-muted">{m.description}</p>
              {m.leaders.length > 0 && (
                <p className="mt-3 text-sm">
                  Led by{" "}
                  {m.leaders.map((p, i) => (
                    <span key={p.slug}>
                      {i > 0 && ", "}
                      <Link href={`/people/${p.slug}`} className="font-semibold text-crimson hover:underline">
                        {displayName(p)}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
