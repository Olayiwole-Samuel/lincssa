import type { Metadata } from "next";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Admin setup", robots: { index: false } };

const STEPS = [
  "Create a free project at supabase.com.",
  "In the SQL Editor, run web/supabase/migrations/0001_initial_schema.sql, then web/supabase/seed.sql.",
  "Copy the Project URL and anon public key (Project Settings → API) into web/.env.local, using .env.example as the template.",
  "In Authentication → Users, add yourself with your email and a password (tick Auto Confirm User).",
  "Make yourself the first super admin with the SQL in web/supabase/README.md.",
  "Restart the dev server and sign in at /admin.",
];

export default function SetupPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-16 md:py-20">
      <h1 className="font-display text-[clamp(2rem,7vw,2.75rem)] leading-tight">Connect the database</h1>
      <p className="mt-3 text-ink-muted">
        {isSupabaseConfigured
          ? "Supabase keys are set. You can sign in."
          : "The admin needs Supabase. Until it's connected, the public site runs on the starter records."}
      </p>
      <ol className="mt-10 space-y-4">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-crimson text-sm font-bold text-white">
              {i + 1}
            </span>
            <span className="min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere]">{step}</span>
          </li>
        ))}
      </ol>
      <Link href={isSupabaseConfigured ? "/admin/login" : "/"} className="mt-10 inline-block text-sm font-semibold text-crimson hover:underline">
        {isSupabaseConfigured ? "Go to sign in →" : "← Back to the site"}
      </Link>
    </main>
  );
}
