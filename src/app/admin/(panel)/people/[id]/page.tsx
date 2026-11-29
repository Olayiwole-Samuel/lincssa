import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { PersonForm, type PersonDefaults } from "@/components/admin/person-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { Badge, Card, Field, Input, LoadingBlock, Notice, PageTitle, Select } from "@/components/admin/ui";
import { addTenure, archivePerson, removeTenure } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { LEVEL_LABEL } from "@/lib/data";
import type { Level } from "@/lib/types";

export const metadata: Metadata = { title: "Edit person" };

type Tenure = {
  id: string;
  status: "elect" | "serving" | "former";
  note: string | null;
  deleted_at: string | null;
  positions: { title: string; level: Level; kind: string; body: string | null; rank: number } | null;
  sessions: { label: string } | null;
};

type Position = { id: string; title: string; level: Level; kind: string; body: string | null; rank: number };

export default function EditPersonPage({ params, searchParams }: PageProps<"/admin/people/[id]">) {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <EditPerson params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditPerson({ params, searchParams }: Pick<PageProps<"/admin/people/[id]">, "params" | "searchParams">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;

  const [{ data: person }, { data: tenures }, { data: positions }, { data: sessions }] = await Promise.all([
    supabase.from("people").select("*, people_private(*)").eq("id", id).maybeSingle(),
    supabase
      .from("tenures")
      .select("id, status, note, deleted_at, positions(title, level, kind, body, rank), sessions(label)")
      .eq("person_id", id)
      .is("deleted_at", null)
      .returns<Tenure[]>(),
    supabase.from("positions").select("id, title, level, kind, body, rank").order("level").order("rank").returns<Position[]>(),
    supabase.from("sessions").select("id, label, is_current").is("deleted_at", null).order("label", { ascending: false }),
  ]);
  if (!person) notFound();

  const defaults: PersonDefaults = {
    ...person,
    private: Array.isArray(person.people_private) ? person.people_private[0] : person.people_private,
  };

  const grouped = (positions ?? []).reduce<Record<string, Position[]>>((acc, p) => {
    const key = `${LEVEL_LABEL[p.level]}${p.kind === "executive" ? "" : p.kind === "parliament" ? " · Parliament" : " · Committees"}`;
    (acc[key] ??= []).push(p);
    return acc;
  }, {});

  return (
    <>
      <Link href="/admin/people" className="text-sm text-ink-muted hover:text-crimson">← People</Link>
      <div className="mt-3">
        <PageTitle
          title={person.name}
          description={person.deleted_at ? "Archived record" : person.is_published ? "Published on the site" : "Draft: not shown on the site"}
          action={
            person.is_published && (
              <Link href={`/people/${person.slug}`} target="_blank" className="text-sm font-semibold text-crimson hover:underline">
                View public profile ↗
              </Link>
            )
          }
        />
      </div>
      {saved && <div className="mb-6"><Notice tone="green">Record created. Now add the roles they held.</Notice></div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <PersonForm person={defaults} />

        <div className="space-y-6">
          <Card title="Roles held">
            {tenures?.length ? (
              <ul className="mb-5 space-y-3">
                {tenures
                  .sort((a, b) => (a.positions?.rank ?? 99) - (b.positions?.rank ?? 99))
                  .map((t) => (
                    <li key={t.id} className="rounded-xl border border-line p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold leading-snug">
                            {t.positions?.body ? `${t.positions.body}: ` : ""}
                            {t.positions?.title}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {t.positions ? LEVEL_LABEL[t.positions.level] : ""} · {t.sessions?.label ?? "Session not set"}
                          </p>
                          {t.note && <p className="mt-1 text-xs text-ink-muted">{t.note}</p>}
                        </div>
                        <Badge tone={t.status === "former" ? "neutral" : "crimson"}>{t.status}</Badge>
                      </div>
                      <form action={removeTenure} className="mt-2">
                        <input type="hidden" name="id" value={t.id} />
                        <SubmitButton variant="danger" pendingText="Removing…" confirm="Remove this role from their record?">
                          Remove
                        </SubmitButton>
                      </form>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="mb-5 text-sm text-ink-muted">No roles yet.</p>
            )}

            <ActionForm action={addTenure} className="space-y-4 border-t border-line pt-5">
              <p className="text-sm font-bold">Add a role</p>
              <input type="hidden" name="person_id" value={id} />
              <Field label="Office or seat" htmlFor="position_id">
                <Select id="position_id" name="position_id" required defaultValue="">
                  <option value="" disabled>Choose…</option>
                  {Object.entries(grouped).map(([group, list]) => (
                    <optgroup key={group} label={group}>
                      {list.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.body ? `${p.body}: ${p.title}` : p.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </Field>
              <Field label="Session" htmlFor="session_id" hint="Leave blank if not yet confirmed.">
                <Select id="session_id" name="session_id" defaultValue="">
                  <option value="">Not confirmed</option>
                  {sessions?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                      {s.is_current ? " (current)" : ""}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Status" htmlFor="status">
                <Select id="status" name="status" defaultValue="former">
                  <option value="elect">Elect (not yet sworn in)</option>
                  <option value="serving">Serving</option>
                  <option value="former">Former</option>
                </Select>
              </Field>
              <Field label="Note" htmlFor="note" hint="Optional, e.g. Pioneer holder of the office.">
                <Input id="note" name="note" />
              </Field>
              <SubmitButton pendingText="Adding…">Add role</SubmitButton>
            </ActionForm>
            <p className="mt-4 text-xs text-ink-muted">
              Office missing? <Link href="/admin/sessions#offices" className="font-semibold text-crimson hover:underline">Add it here</Link>.
            </p>
          </Card>

          {!person.deleted_at && (
            <Card title="Archive">
              <p className="mb-4 text-sm text-ink-muted">Hides this record everywhere. It can be restored from the People page.</p>
              <form action={archivePerson}>
                <input type="hidden" name="id" value={id} />
                <SubmitButton variant="danger" pendingText="Archiving…" confirm={`Archive ${person.name}'s record?`}>
                  Archive record
                </SubmitButton>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
