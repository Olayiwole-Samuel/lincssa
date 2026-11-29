import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "About",
  description: "About LINCSSA, the student association of the Department of Linguistics and Communication Studies.",
};

const STRUCTURE = [
  { name: "Students' Union", detail: "Osun State University" },
  { name: "COHACSA", detail: "College of Humanities and Culture Students' Association" },
  { name: "FACSA", detail: "Faculty of Culture Students' Association" },
  { name: "LINCSSA", detail: "Linguistics and Communication Studies Students' Association", current: true },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Effective communication links the world"
        intro="LINCSSA is the student association of the Department of Linguistics and Communication Studies, Osun State University, Ikire Campus. It represents every student in the department, and its leaders often go on to serve the faculty, the college and the Students' Union."
      />
      <section className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">Where LINCSSA sits</h2>
          <ol className="mt-6 space-y-3">
            {STRUCTURE.map((s, i) => (
              <li
                key={s.name}
                style={{ marginLeft: `${i * 1.25}rem` }}
                className={`reveal rounded-2xl p-5 ring-1 ${s.current ? "bg-crimson text-white ring-crimson" : "bg-surface ring-line"}`}
              >
                <p className="text-lg font-bold tracking-tight">{s.name}</p>
                <p className={`text-sm ${s.current ? "text-white/80" : "text-ink-muted"}`}>{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold">How the association is run</h2>
          <div className="mt-6 space-y-4 leading-relaxed text-ink-muted">
            <p>
              Officers are elected by students for one academic session. Newly elected officers serve as
              &ldquo;-elect&rdquo; until they are sworn in, when the outgoing council formally hands over.
            </p>
            <p>
              The Public Relations Officer chairs the Editorial Board, which looks after the association&rsquo;s
              publications and, with the PRO Committee, keeps this record up to date.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
