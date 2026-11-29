import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { Badge, Card, Field, Input, LoadingBlock, Notice, PageTitle, Select, formatDateTime } from "@/components/admin/ui";
import { addAdmin, removeAdmin } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Admins" };

type AdminRow = { user_id: string; full_name: string; role: "super_admin" | "editor"; email: string; created_at: string };

export default function AdminsPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Admins />
    </Suspense>
  );
}

async function Admins() {
  const { supabase, role, userId } = await requireAdmin();
  if (role !== "super_admin") {
    return (
      <>
        <PageTitle title="Admins" />
        <Notice>Only a super admin can manage who has access. Ask your super admin if someone needs an account.</Notice>
      </>
    );
  }
  const { data: rows } = await supabase.rpc("list_admins");
  const data = (rows ?? []) as AdminRow[];

  return (
    <>
      <PageTitle title="Admins" description="Who can sign in and edit the records." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <ul className="divide-y divide-line">
            {data.map((a) => (
              <li key={a.user_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block font-semibold">
                    {a.full_name} {a.user_id === userId && <span className="text-xs font-normal text-ink-muted">(you)</span>}
                  </span>
                  <span className="block text-sm text-ink-muted">
                    {a.email} · since {formatDateTime(a.created_at)}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <Badge tone={a.role === "super_admin" ? "crimson" : "neutral"}>{a.role === "super_admin" ? "Super admin" : "Editor"}</Badge>
                  {a.user_id !== userId && (
                    <form action={removeAdmin}>
                      <input type="hidden" name="user_id" value={a.user_id} />
                      <SubmitButton variant="danger" pendingText="Removing…" confirm={`Remove ${a.full_name}'s admin access?`}>
                        Remove
                      </SubmitButton>
                    </form>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Add an admin">
          <p className="mb-4 text-sm text-ink-muted">
            First invite them in Supabase (Authentication → Users → Invite user). Once they have set a password, add them here.
          </p>
          <ActionForm action={addAdmin} className="space-y-4">
            <Field label="Full name" htmlFor="full_name">
              <Input id="full_name" name="full_name" required />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input id="email" name="email" type="email" required />
            </Field>
            <Field label="Role" htmlFor="role" hint="Editors manage records. Super admins also manage admins.">
              <Select id="role" name="role" defaultValue="editor">
                <option value="editor">Editor</option>
                <option value="super_admin">Super admin</option>
              </Select>
            </Field>
            <SubmitButton pendingText="Adding…">Add admin</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
