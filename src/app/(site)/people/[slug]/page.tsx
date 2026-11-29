import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Portrait } from "@/components/portrait";
import { displayName, getAllPersonSlugs, getPerson, LEVEL_LABEL, roleLabel } from "@/lib/data";

export async function generateStaticParams() {
  return (await getAllPersonSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/people/[slug]">): Promise<Metadata> {
  const person = await getPerson((await params).slug);
  if (!person) return {};
  const role = person.tenures[0]?.role;
  return {
    title: displayName(person),
    description: person.bio ?? `${displayName(person)}${role ? `, ${role}` : ""}: LINCSSA record.`,
    openGraph: person.photo ? { images: [person.photo] } : undefined,
  };
}

const STATUS_LABEL = { elect: "Elect", serving: "Serving", former: "Former" } as const;

export default function PersonPage({ params }: PageProps<"/people/[slug]">) {
  return (
    <Suspense fallback={<PersonSkeleton />}>
      <PersonRecordView params={params} />
    </Suspense>
  );
}

function PersonSkeleton() {
  return (
    <div aria-busy className="mx-auto grid max-w-6xl animate-pulse gap-10 px-5 pt-24 md:grid-cols-[minmax(0,340px)_1fr] md:gap-14">
      <div className="aspect-[4/5] rounded-3xl bg-surface-muted" />
      <div className="space-y-4">
        <div className="h-3 w-32 rounded bg-surface-muted" />
        <div className="h-12 w-3/4 rounded bg-surface-muted" />
        <div className="h-24 w-full rounded bg-surface-muted" />
      </div>
    </div>
  );
}

async function PersonRecordView({ params }: Pick<PageProps<"/people/[slug]">, "params">) {
  const person = await getPerson((await params).slug);
  if (!person) notFound();
  const isServing = person.tenures.some((t) => t.status !== "former" && t.level === "department");

  return (
    <article className="mx-auto max-w-6xl px-5 pt-12 md:pt-16">
      <Link href={isServing ? "/executives" : "/leaders"} className="text-sm text-ink-muted hover:text-crimson">
        ← {isServing ? "Executive Council" : "All past leaders"}
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,340px)_1fr] md:gap-14">
        <Portrait
          name={person.name}
          photo={person.photo}
          sizes="(min-width: 768px) 340px, 100vw"
          priority
          className="animate-fade aspect-[4/5] w-full rounded-3xl ring-1 ring-line [--monogram:4rem]"
        />

        <div className="animate-rise">
          {person.tenures[0] && (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{roleLabel(person.tenures[0])}</p>
          )}
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            {displayName(person)}
          </h1>
          {person.alias && <p className="mt-2 text-lg text-ink-muted">Popularly known as &ldquo;{person.alias}&rdquo;</p>}

          {person.bio && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-pretty">{person.bio}</p>}

          <section aria-labelledby="record" className="mt-12">
            <h2 id="record" className="font-display text-2xl font-semibold">Leadership record</h2>
            <ol className="mt-6 border-l-2 border-line">
              {person.tenures.map((t) => (
                <li key={t.role + t.level} className="reveal relative pb-7 pl-7 last:pb-0">
                  <span
                    aria-hidden
                    className={`absolute -left-[7px] top-1.5 size-3 rounded-full ring-4 ring-paper ${
                      t.status === "former" ? "bg-gold" : "bg-crimson"
                    }`}
                  />
                  <p className="font-semibold">{roleLabel(t)}</p>
                  <p className="text-sm text-ink-muted">{LEVEL_LABEL[t.level]}</p>
                  <p className="mt-1 text-sm">
                    <span className="font-medium">{STATUS_LABEL[t.status]}</span>
                    {t.sessions.length > 0 && <span className="text-ink-muted"> · {t.sessions.join(", ")}</span>}
                    {t.note && <span className="text-ink-muted"> · {t.note}</span>}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {person.recognitions.length > 0 && (
            <section aria-labelledby="honours" className="mt-12">
              <h2 id="honours" className="font-display text-2xl font-semibold">Recognition</h2>
              <ul className="mt-4 space-y-3">
                {person.recognitions.map((r) => (
                  <li key={r.citation} className="rounded-2xl bg-gold-tint p-5 text-sm leading-relaxed">
                    {r.citation}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
