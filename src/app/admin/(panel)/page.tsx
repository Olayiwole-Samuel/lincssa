import Link from "next/link";
import { Suspense } from "react";
import { Card, LoadingBlock, PageTitle, buttonClass, formatDateTime } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export default function AdminHome() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const { supabase, fullName } = await requireAdmin();
  const head = { count: "exact" as const, head: true };
  const [people, published, drafts, milestones, current, activity] = await Promise.all([
    supabase.from("people").select("*", head).is("deleted_at", null),
    supabase.from("people").select("*", head).is("deleted_at", null).eq("is_published", true),
    supabase.from("people").select("*", head).is("deleted_at", null).eq("is_published", false),
    supabase.from("milestones").select("*", head).is("deleted_at", null),
    supabase.from("sessions").select("id, label, sworn_in_on").eq("is_current", true).is("deleted_at", null).maybeSingle(),
    supabase.from("audit_log").select("id, at, table_name, action").order("at", { ascending: false }).limit(8),
  ]);

  const stats = [
    { label: "People on record", value: people.count ?? 0 },
    { label: "Published", value: published.count ?? 0 },
    { label: "Drafts (hidden)", value: drafts.count ?? 0 },
    { label: "Milestones", value: milestones.count ?? 0 },
  ];

  return (
    <>
      <PageTitle
        title={`Welcome, ${fullName.split(" ")[0]}`}
        description={
          current.data
            ? `Current session: ${current.data.label}${current.data.sworn_in_on ? " · sworn in" : " · council not yet sworn in"}`
            : "No current session set yet."
        }
        action={
          <Link href="/admin/people/new" className={buttonClass.primary}>
            + Add a person
          </Link>
        }
      />

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-surface p-5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{s.label}</dt>
            <dd className="mt-2 font-display text-3xl text-crimson">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card title="Quick actions">
          <ul className="space-y-2 text-sm">
            <li><Link className="font-semibold text-crimson hover:underline" href="/admin/people">Edit a profile or add a role</Link></li>
            <li><Link className="font-semibold text-crimson hover:underline" href="/admin/sessions">Start a new session or swear in the council</Link></li>
            <li><Link className="font-semibold text-crimson hover:underline" href="/admin/milestones">Record a milestone</Link></li>
          </ul>
        </Card>
        <Card title="Recent activity" action={<Link href="/admin/audit" className="text-xs font-semibold text-crimson hover:underline">See all</Link>}>
          {activity.data?.length ? (
            <ul className="divide-y divide-line text-sm">
              {activity.data.map((a) => (
                <li key={a.id} className="flex justify-between gap-4 py-2">
                  <span>
                    <span className="font-semibold">{a.action.toLowerCase()}</span> in {a.table_name.replace("_", " ")}
                  </span>
                  <span className="shrink-0 text-ink-muted">{formatDateTime(a.at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">No changes yet.</p>
          )}
        </Card>
      </div>
    </>
  );
}
