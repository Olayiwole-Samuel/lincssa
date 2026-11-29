import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Portrait } from "@/components/portrait";
import { displayName, getPastLeaders, LEVEL_LABEL } from "@/lib/data";

export const metadata: Metadata = {
  title: "Past Leaders",
  description:
    "Former LINCSSA executives and stakeholders, including those who went on to lead at faculty, college and Students' Union level.",
};

export default async function LeadersPage() {
  const leaders = await getPastLeaders();

  return (
    <>
      <PageHeader
        eyebrow="Hall of fame"
        title="Past Leaders"
        intro="Former executives and stakeholders of LINCSSA, including those who went on to serve the faculty, the college and the Students' Union."
      />
      <section className="mx-auto max-w-6xl px-5">
        <ul className="grid gap-5 md:grid-cols-2">
          {leaders.map((p) => (
            <li key={p.slug} className="reveal">
              <Link
                href={`/people/${p.slug}`}
                className="lift group flex h-full gap-5 rounded-3xl bg-surface p-5 ring-1 ring-line hover:ring-gold"
              >
                <Portrait
                  name={p.name}
                  photo={p.photo}
                  sizes="96px"
                  className="size-20 shrink-0 rounded-2xl [--monogram:1.5rem] md:size-24"
                />
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight leading-snug group-hover:underline">
                    {displayName(p)}
                    {p.alias && <span className="font-sans text-sm font-normal text-ink-muted"> &ldquo;{p.alias}&rdquo;</span>}
                  </h2>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {p.tenures.map((t) => (
                      <li
                        key={t.role + t.level}
                        className="rounded-full bg-crimson-tint px-2.5 py-1 text-xs font-medium text-crimson"
                      >
                        {t.role}
                        <span className="text-ink-muted"> · {LEVEL_LABEL[t.level].split(" · ")[0]}</span>
                      </li>
                    ))}
                  </ul>
                  {p.bio && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">{p.bio}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
