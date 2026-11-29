import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { Badge, Card, Field, Input, LoadingBlock, PageTitle, Select, Textarea } from "@/components/admin/ui";
import { archiveMilestone, saveMilestone } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Milestones" };

type Milestone = {
  id: string;
  title: string;
  description: string | null;
  session_id: string | null;
  is_published: boolean;
  sessions: { label: string } | null;
  milestone_people: { person_id: string }[];
};

type Option = { id: string; label: string };

export default function MilestonesPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Milestones />
    </Suspense>
  );
}

function MilestoneForm({ m, sessions, people }: { m?: Milestone; sessions: Option[]; people: Option[] }) {
  const key = m?.id ?? "new";
  return (
    <ActionForm action={saveMilestone} className="space-y-4">
      {m && <input type="hidden" name="id" value={m.id} />}
      <Field label="Title" htmlFor={`title-${key}`}>
        <Input id={`title-${key}`} name="title" defaultValue={m?.title} required placeholder="e.g. E-voting comes to departmental elections" />
      </Field>
      <Field label="What happened" htmlFor={`desc-${key}`}>
        <Textarea id={`desc-${key}`} name="description" rows={3} defaultValue={m?.description ?? ""} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Session" htmlFor={`session-${key}`}>
          <Select id={`session-${key}`} name="session_id" defaultValue={m?.session_id ?? ""}>
            <option value="">Not sure</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Led by" htmlFor={`people-${key}`} hint="Hold Ctrl to pick more than one.">
          <Select id={`people-${key}`} name="people" multiple size={4} defaultValue={m?.milestone_people.map((p) => p.person_id) ?? []}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2.5 text-sm font-semibold">
          <input type="checkbox" name="is_published" defaultChecked={m?.is_published ?? true} className="size-4 accent-crimson" />
          Show on the History page
        </label>
        <SubmitButton>{m ? "Save" : "Add milestone"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

async function Milestones() {
  const { supabase } = await requireAdmin();
  const [{ data: milestones }, { data: sessionRows }, { data: peopleRows }] = await Promise.all([
    supabase
      .from("milestones")
      .select("id, title, description, session_id, is_published, sessions(label), milestone_people(person_id)")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .returns<Milestone[]>(),
    supabase.from("sessions").select("id, label").is("deleted_at", null).order("label", { ascending: false }),
    supabase.from("people").select("id, name").is("deleted_at", null).order("name"),
  ]);
  const sessions: Option[] = sessionRows ?? [];
  const people: Option[] = (peopleRows ?? []).map((p) => ({ id: p.id, label: p.name }));

  return (
    <>
      <PageTitle title="Milestones" description="Projects and firsts for the History page, linked to the leaders behind them." />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {milestones?.map((m) => (
            <Card key={m.id}>
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-semibold">{m.title}</span>
                    <span className="text-xs text-ink-muted">{m.sessions?.label ?? "Session not set"}</span>
                  </span>
                  {m.is_published ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>}
                </summary>
                <div className="mt-5 border-t border-line pt-5">
                  <MilestoneForm m={m} sessions={sessions} people={people} />
                  <form action={archiveMilestone} className="mt-3">
                    <input type="hidden" name="id" value={m.id} />
                    <SubmitButton variant="danger" pendingText="Removing…" confirm="Remove this milestone?">
                      Remove milestone
                    </SubmitButton>
                  </form>
                </div>
              </details>
            </Card>
          ))}
          {!milestones?.length && (
            <Card>
              <p className="text-sm text-ink-muted">No milestones yet.</p>
            </Card>
          )}
        </div>
        <Card title="Add a milestone">
          <MilestoneForm sessions={sessions} people={people} />
        </Card>
      </div>
    </>
  );
}
