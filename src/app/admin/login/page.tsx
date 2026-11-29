import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (!isSupabaseConfigured) redirect("/admin/setup");
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/brand/lincssa-logo.png" alt="" width={64} height={64} className="rounded-full" priority />
          <h1 className="mt-5 font-display text-3xl">LINCSSA Admin</h1>
          <p className="mt-1.5 text-sm text-ink-muted">Sign in to manage the association&rsquo;s records.</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <Suspense>
            <LoginForm searchParams={searchParams} />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-xs text-ink-muted">
          Admin accounts are created by a super admin. There is no public sign-up.
        </p>
      </div>
    </main>
  );
}
