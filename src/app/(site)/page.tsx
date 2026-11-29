import Image from "next/image";
import Link from "next/link";
import { Portrait } from "@/components/portrait";
import { displayName, getCurrentCouncil, getMilestones, getPastLeaders, roleLabel } from "@/lib/data";

export default async function HomePage() {
  const [council, leaders, milestones] = await Promise.all([getCurrentCouncil(), getPastLeaders(), getMilestones()]);
  const president = council.find((s) => s.tenure.role === "President");
  const isElect = council.length > 0 && council.every((s) => s.tenure.status === "elect");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-crimson-deep text-[#fbf3e4]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgba(240,194,75,0.28),transparent_60%),radial-gradient(40rem_30rem_at_0%_120%,rgba(163,20,28,0.9),transparent_70%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1.4fr_1fr] md:py-28">
          <div>
            <p className="animate-rise text-xs font-semibold uppercase tracking-[0.2em] text-gold-bright">
              Osun State University · Ikire Campus
            </p>
            <h1 style={{ "--d": "80ms" } as React.CSSProperties} className="animate-rise mt-5 font-display text-[clamp(2.1rem,8.6vw,4.75rem)] leading-[1.02] text-balance [overflow-wrap:anywhere]">
              Linguistics and Communication Studies Students&rsquo; Association
            </h1>
            <p style={{ "--d": "180ms" } as React.CSSProperties} className="animate-rise mt-6 max-w-xl text-lg text-[#f1e3cf] text-pretty">
              The official record of LINCSSA: the people who have led the association, the work they did, and the
              history they leave for every set that follows.
            </p>
            <div style={{ "--d": "280ms" } as React.CSSProperties} className="animate-rise mt-9 flex flex-wrap gap-3">
              <Link
                href="/executives"
                className="rounded-full bg-gold-bright px-6 py-3 text-sm font-semibold text-[#2a1406] transition hover:bg-[#f6d47a]"
              >
                Meet the Executive Council
              </Link>
              <Link
                href="/leaders"
                className="rounded-full border border-[#f1e3cf]/40 px-6 py-3 text-sm font-semibold transition hover:border-[#f1e3cf] hover:bg-white/5"
              >
                Past Leaders
              </Link>
            </div>
          </div>
          <div style={{ "--d": "200ms" } as React.CSSProperties} className="animate-fade relative mx-auto w-64 md:w-full md:max-w-sm">
            <div aria-hidden className="animate-spin-slow absolute inset-[-12%] rounded-full border border-dashed border-gold-bright/25" />
            <div aria-hidden className="absolute inset-[-24%] rounded-full border border-gold-bright/10" />
            <Image
              src="/brand/lincssa-logo.png"
              alt="LINCSSA crest: Effective Communication Links the World"
              width={480}
              height={480}
              priority
              className="animate-float relative rounded-full shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]"
            />
          </div>
        </div>
      </section>

      {/* Facts strip */}
      <section aria-label="At a glance" className="border-b border-line bg-surface">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 md:grid-cols-4">
          {[
            { k: "Executive offices", v: council.length },
            { k: "Past leaders on record", v: leaders.length },
            { k: "Milestones", v: milestones.length },
            { k: "Motto", v: "Effective communication links the world", small: true },
          ].map((f) => (
            <div key={f.k} className="reveal py-7 md:px-6 md:first:pl-0">
              <dt className="text-xs uppercase tracking-[0.14em] text-ink-muted">{f.k}</dt>
              <dd className={`mt-2 font-display font-semibold ${f.small ? "text-base leading-snug" : "text-4xl text-crimson"}`}>
                {f.v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Council preview */}
      <section className="mx-auto max-w-6xl px-5 pt-20">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              {isElect ? "Incoming council" : "Current session"}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              {isElect ? "The Executive Council-Elect" : "The Executive Council"}
            </h2>
          </div>
          <Link href="/executives" className="text-sm font-semibold text-crimson underline-offset-4 hover:underline">
            View all officers →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-[1.1fr_2fr]">
          {president && (
            <Link
              href={`/people/${president.person.slug}`}
              className="reveal lift group relative overflow-hidden rounded-3xl bg-surface ring-1 ring-line"
            >
              <Portrait
                name={president.person.name}
                photo={president.person.photo}
                sizes="(min-width: 768px) 380px, 100vw"
                className="aspect-[4/5] w-full transition duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-24 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-bright">{roleLabel(president.tenure)}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{displayName(president.person)}</p>
              </div>
            </Link>
          )}
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {council
              .filter((s) => s !== president)
              .slice(0, 6)
              .map(({ tenure, person }) => (
                <li key={person.slug + tenure.role} className="reveal">
                  <Link href={`/people/${person.slug}`} className="group block">
                    <Portrait
                      name={person.name}
                      photo={person.photo}
                      sizes="(min-width: 768px) 220px, 45vw"
                      className="lift aspect-square w-full rounded-2xl ring-1 ring-line"
                    />
                    <p className="mt-3 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-crimson">{roleLabel(tenure)}</p>
                    <p className="font-semibold leading-snug group-hover:underline">{person.name}</p>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>

      {/* Milestones */}
      <section className="mx-auto max-w-6xl px-5 pt-24">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Our history</p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">Work that outlasts a tenure</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {milestones.map((m, i) => (
            <li key={m.title} className="reveal lift rounded-3xl bg-surface p-7 ring-1 ring-line">
              <p className="text-sm font-bold text-gold">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-xl font-bold tracking-tight leading-snug">{m.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{m.description}</p>
            </li>
          ))}
        </ol>
        <Link href="/history" className="mt-8 inline-block text-sm font-semibold text-crimson underline-offset-4 hover:underline">
          Read the full history →
        </Link>
      </section>
    </>
  );
}
