import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, LoadingBlock, Notice, PageTitle, buttonClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/submit-button";
import { restorePerson } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { initials } from "@/lib/data";
import { storageUrl } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "People" };

export default function PeoplePage({ searchParams }: PageProps<"/admin/people">) {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <PeopleList searchParams={searchParams} />
    </Suspense>
  );
}

type Row = {
  id: string;
  slug: string;
  name: string;
  honorific: string | null;
  alias: string | null;
  photo_path: string | null;
  is_published: boolean;
  deleted_at: string | null;
  tenures: { status: string; deleted_at: string | null; positions: { title: string; level: string } | null }[];
};

async function PeopleList({ searchParams }: Pick<PageProps<"/admin/people">, "searchParams">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";

  let query = supabase
    .from("people")
    .select("id, slug, name, honorific, alias, photo_path, is_published, deleted_at, tenures(status, deleted_at, positions(title, level))")
    .order("name");
  if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, "")}%,alias.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data, error } = await query.returns<Row[]>();

  const active = (data ?? []).filter((p) => !p.deleted_at);
  const archived = (data ?? []).filter((p) => p.deleted_at);

  return (
    <>
      <PageTitle
        title="People"
        description="Everyone on record: current officers, past leaders and stakeholders."
        action={<Link href="/admin/people/new" className={buttonClass.primary}>+ Add a person</Link>}
      />
      {params.archived && <div className="mb-5"><Notice>Moved to the archive. You can restore it below.</Notice></div>}
      {error && <Notice tone="crimson">{error.message}</Notice>}

      <form className="mb-5" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name or alias…"
          className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm focus:border-gold focus:outline-none md:w-80"
        />
      </form>

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {active.map((p) => {
          const roles = p.tenures.filter((t) => !t.deleted_at);
          const live = roles.find((t) => t.status !== "former");
          const photo = storageUrl("portraits", p.photo_path);
          return (
            <li key={p.id}>
              <Link href={`/admin/people/${p.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-surface-muted">
                {photo ? (
                  <Image src={photo} alt="" width={44} height={44} className="size-11 rounded-full object-cover object-top" />
                ) : (
                  <span className="flex size-11 items-center justify-center rounded-full bg-crimson-tint text-sm font-bold text-crimson">
                    {initials(p.name)}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {p.honorific ? `${p.honorific} ` : ""}
                    {p.name}
                    {p.alias && <span className="font-normal text-ink-muted"> “{p.alias}”</span>}
                  </span>
                  <span className="block truncate text-sm text-ink-muted">
                    {roles.length ? roles.map((t) => t.positions?.title).filter(Boolean).join(" · ") : "No roles yet"}
                  </span>
                </span>
                <span className="flex shrink-0 gap-2">
                  {live && <Badge tone="crimson">{live.status === "elect" ? "Elect" : "Serving"}</Badge>}
                  {p.is_published ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>}
                </span>
              </Link>
            </li>
          );
        })}
        {!active.length && <li className="px-5 py-10 text-center text-sm text-ink-muted">No one found.</li>}
      </ul>

      {archived.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-sm font-semibold text-ink-muted">Archive ({archived.length})</summary>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
            {archived.map((p) => (
              <li key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{p.name}</span>
                <form action={restorePerson}>
                  <input type="hidden" name="id" value={p.id} />
                  <SubmitButton variant="secondary" pendingText="Restoring…">Restore</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
