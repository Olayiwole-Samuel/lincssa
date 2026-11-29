import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-xl font-bold tracking-tight">Linguistics and Communication Studies Students&rsquo; Association</p>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            Department of Linguistics and Communication Studies, Faculty of Culture, College of Humanities and Culture.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Image src="/brand/uniosun-logo.png" alt="" width={36} height={37} />
            <span className="text-sm text-ink-muted">Osun State University, Ikire Campus</span>
          </div>
        </div>
        <nav aria-label="Records">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Records</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-crimson" href="/executives">Executive Council</Link></li>
            <li><Link className="hover:text-crimson" href="/leaders">Past Leaders</Link></li>
            <li><Link className="hover:text-crimson" href="/history">History</Link></li>
          </ul>
        </nav>
        <nav aria-label="Association">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Association</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-crimson" href="/about">About LINCSSA</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-ink-muted">
          &ldquo;Effective communication links the world.&rdquo; Maintained by the LINCSSA PRO Committee and Editorial Board.
        </p>
      </div>
    </footer>
  );
}
