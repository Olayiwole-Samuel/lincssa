import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { Badge, Card, Field, Input, LoadingBlock, PageTitle, Select } from "@/components/admin/ui";
import { addPosition, makeSessionCurrent, saveSession, swearInCouncil } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { LEVEL_LABEL } from "@/lib/data";
import type { Level } from "@/lib/types";

export const metadata: Metadata = { title: "Sessions & handover" };

export default function SessionsPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Sessions />
    </Suspense>
  );
}

async function Sessions() {
  const { supabase } = await requireAdmin();
  const [{ data: sessions }, { data: positions }, { count: electCount }] = await Promise.all([
    supabase.from("sessions").select("id, label, starts_on, ends_on, sworn_in_on, is_current").is("deleted_at", null).order("label", { ascending: false }),
    supabase.from("positions").select("id, title, level, kind, body, rank").order("level").order("kind").order("rank"),
    supabase.from("tenures").select("*", { count: "exact", head: true }).eq("status", "elect").is("deleted_at", null),
  ]);
  const current = sessions?.find((s) => s.is_current);

  return (
    <>
      <PageTitle title="Sessions & handover" description="Academic sessions, the swearing-in of each new council, and the list of offices." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Handover">
          {current ? (
            <>
              <p className="text-sm">
                Current session: <span className="font-semibold">{current.label}</span>
                {current.sworn_in_on ? ` · sworn in ${current.sworn_in_on}` : ""}
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Swearing in changes every <strong>Elect</strong> officer in {current.label} to <strong>Serving</strong>, and the
                previous council to <strong>Former</strong>. There {electCount === 1 ? "is" : "are"} {electCount ?? 0} officer
                {electCount === 1 ? "" : "s"}-elect right now.
              </p>
              <ActionForm action={swearInCouncil} className="mt-5 flex flex-wrap items-end gap-3">
                <Field label="Date of swearing-in" htmlFor="sworn_in_on">
                  <Input id="sworn_in_on" name="sworn_in_on" type="date" className="w-auto" />
                </Field>
                <SubmitButton pendingText="Swearing in…" confirm={`Swear in the ${current.label} council? This updates every officer's status.`}>
                  Swear in council
                </SubmitButton>
              </ActionForm>
            </>
          ) : (
            <p className="text-sm text-ink-muted">Add a session and make it current first.</p>
          )}
        </Card>

        <Card title="Add a session">
          <ActionForm action={saveSession} className="space-y-4">
            <Field label="Session" htmlFor="label" hint="e.g. 2025/2026">
              <Input id="label" name="label" required placeholder="2025/2026" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Starts" htmlFor="starts_on">
                <Input id="starts_on" name="starts_on" type="date" />
              </Field>
              <Field label="Ends" htmlFor="ends_on">
                <Input id="ends_on" name="ends_on" type="date" />
              </Field>
            </div>
            <SubmitButton pendingText="Adding…">Add session</SubmitButton>
          </ActionForm>
        </Card>
      </div>

      <Card title="All sessions" className="mt-6">
        <ul className="divide-y divide-line">
          {sessions?.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <details className="min-w-0 flex-1">
                <summary className="cursor-pointer list-none">
                  <span className="font-semibold">{s.label}</span>{" "}
                  {s.is_current && <Badge tone="crimson">Current</Badge>}{" "}
                  {s.sworn_in_on && <Badge tone="green">Sworn in {s.sworn_in_on}</Badge>}
                  <span className="ml-2 text-xs text-ink-muted underline">edit</span>
                </summary>
                <ActionForm action={saveSession} className="mt-3 flex flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={s.id} />
                  <Field label="Session" htmlFor={`label-${s.id}`}>
                    <Input id={`label-${s.id}`} name="label" defaultValue={s.label} className="w-40" />
                  </Field>
                  <Field label="Starts" htmlFor={`starts-${s.id}`}>
                    <Input id={`starts-${s.id}`} name="starts_on" type="date" defaultValue={s.starts_on ?? ""} className="w-auto" />
                  </Field>
                  <Field label="Ends" htmlFor={`ends-${s.id}`}>
                    <Input id={`ends-${s.id}`} name="ends_on" type="date" defaultValue={s.ends_on ?? ""} className="w-auto" />
                  </Field>
                  <SubmitButton variant="secondary">Save</SubmitButton>
                </ActionForm>
              </details>
              {!s.is_current && (
                <form action={makeSessionCurrent}>
                  <input type="hidden" name="id" value={s.id} />
                  <SubmitButton variant="secondary" pendingText="Updating…" confirm={`Make ${s.label} the current session?`}>
                    Make current
                  </SubmitButton>
                </form>
              )}
            </li>
          ))}
          {!sessions?.length && <li className="py-6 text-center text-sm text-ink-muted">No sessions yet.</li>}
        </ul>
      </Card>

      <Card title="Offices, seats and committees" className="mt-6">
        <div id="offices" className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="grid gap-6 sm:grid-cols-2">
            {(["department", "faculty", "college", "union"] as Level[]).map((level) => {
              const list = positions?.filter((p) => p.level === level) ?? [];
              if (!list.length) return null;
              return (
                <div key={level}>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">{LEVEL_LABEL[level]}</p>
                  <ol className="mt-2 space-y-1 text-sm">
                    {list.map((p) => (
                      <li key={p.id} className="flex justify-between gap-2">
                        <span>{p.body ? `${p.body}: ${p.title}` : p.title}</span>
                        <span className="text-xs text-ink-muted">{p.kind}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
          <ActionForm action={addPosition} className="space-y-4 rounded-xl bg-surface-muted p-4">
            <p className="text-sm font-bold">Add an office</p>
            <Field label="Title" htmlFor="title">
              <Input id="title" name="title" required placeholder="e.g. Financial Secretary" />
            </Field>
            <Field label="Level" htmlFor="level">
              <Select id="level" name="level" defaultValue="department">
                {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => (
                  <option key={l} value={l}>{LEVEL_LABEL[l]}</option>
                ))}
              </Select>
            </Field>
            <Field label="Type" htmlFor="kind">
              <Select id="kind" name="kind" defaultValue="executive">
                <option value="executive">Executive office</option>
                <option value="parliament">Parliament seat</option>
                <option value="committee">Committee role</option>
              </Select>
            </Field>
            <Field label="Committee name" htmlFor="body" hint="Only for committee roles, e.g. Editorial Board.">
              <Input id="body" name="body" />
            </Field>
            <Field label="Rank" htmlFor="rank" hint="1 = most senior. Sets the order on the site.">
              <Input id="rank" name="rank" type="number" min={1} max={99} defaultValue={50} />
            </Field>
            <SubmitButton pendingText="Adding…">Add office</SubmitButton>
          </ActionForm>
        </div>
      </Card>
    </>
  );
}
