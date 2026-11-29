import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PersonForm } from "@/components/admin/person-form";
import { LoadingBlock, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add a person" };

export default function NewPersonPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <NewPerson />
    </Suspense>
  );
}

async function NewPerson() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/people" className="text-sm text-ink-muted hover:text-crimson">← People</Link>
      <div className="mt-3">
        <PageTitle title="Add a person" description="Create their record first. You can add their roles on the next screen." />
      </div>
      <PersonForm />
    </>
  );
}
