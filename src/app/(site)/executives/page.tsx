import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Portrait } from "@/components/portrait";
import { displayName, getCurrentCouncil, roleLabel } from "@/lib/data";

export const metadata: Metadata = {
  title: "Executive Council",
  description: "The serving executive council of LINCSSA, in constitutional order.",
};

export default async function ExecutivesPage() {
  const council = await getCurrentCouncil();
  const isElect = council.length > 0 && council.every((s) => s.tenure.status === "elect");

  return (
    <>
      <PageHeader
        eyebrow={isElect ? "Incoming council" : "Current session"}
        title={isElect ? "The Executive Council-Elect" : "The Executive Council"}
        intro={
          isElect
            ? "The newly elected officers of LINCSSA, listed in order of office. They take office when they are sworn in."
            : "The elected officers who lead LINCSSA this session, listed in order of office."
        }
      />
      <section className="mx-auto max-w-6xl px-5">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {council.map(({ tenure, person }, i) => (
            <li key={person.slug + tenure.role} className="reveal">
              <Link href={`/people/${person.slug}`} className="group block">
                <Portrait
                  name={person.name}
                  photo={person.photo}
                  sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 100vw"
                  priority={i < 4}
                  className="lift aspect-[4/5] w-full rounded-3xl ring-1 ring-line group-hover:ring-2 group-hover:ring-gold"
                />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-crimson">{roleLabel(tenure)}</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight leading-snug group-hover:underline">
                  {displayName(person)}
                </h2>
                {person.alias && <p className="text-sm text-ink-muted">&ldquo;{person.alias}&rdquo;</p>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
