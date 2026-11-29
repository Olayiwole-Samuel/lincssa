import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/admin/login/actions";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · LINCSSA Admin" },
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/people", label: "People" },
  { href: "/admin/sessions", label: "Sessions & handover" },
  { href: "/admin/milestones", label: "Milestones" },
  { href: "/admin/audit", label: "Activity log" },
  { href: "/admin/admins", label: "Admins" },
];

async function SignedInAs() {
  const { fullName, role } = await requireAdmin();
  return (
    <div className="border-t border-line p-4">
      <p className="truncate text-sm font-semibold">{fullName}</p>
      <p className="text-xs text-ink-muted">{role === "super_admin" ? "Super admin" : "Editor"}</p>
      <form action={signOut} className="mt-3">
        <button className="text-xs font-semibold text-crimson hover:underline">Sign out</button>
      </form>
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-surface md:sticky md:top-0 md:flex md:h-screen md:flex-col md:border-b-0 md:border-r">
        <Link href="/admin" className="flex items-center gap-3 px-5 py-5">
          <Image src="/brand/lincssa-logo.png" alt="" width={36} height={36} className="rounded-full" />
          <span className="leading-tight">
            <span className="block font-display text-base">LINCSSA</span>
            <span className="block text-xs text-ink-muted">Records admin</span>
          </span>
        </Link>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            target="_blank"
            className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition hover:bg-surface-muted hover:text-ink md:mt-auto"
          >
            View public site ↗
          </Link>
        </nav>
        <div className="hidden md:block">
          <Suspense fallback={<div className="h-24 border-t border-line" />}>
            <SignedInAs />
          </Suspense>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
