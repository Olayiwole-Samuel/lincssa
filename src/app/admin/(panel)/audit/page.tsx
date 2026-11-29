import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Card, LoadingBlock, PageTitle, formatDateTime } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Activity log" };

type Row = Record<string, unknown> | null;
type Entry = { id: number; at: string; actor: string | null; table_name: string; action: string; before: Row; after: Row };

const IGNORED = new Set(["created_at", "updated_at"]);

function label(r: Row) {
  return String(r?.name ?? r?.title ?? r?.label ?? r?.full_name ?? "");
}

function describe(before: Row, after: Row) {
  if (!before) return label(after) || "new record";
  if (!after) return label(before) || "record";
  const changed = Object.keys(after).filter((k) => !IGNORED.has(k) && JSON.stringify(before[k]) !== JSON.stringify(after[k]));
  const subject = label(after);
  return `${subject}${subject ? ": " : ""}${changed.join(", ").replace(/_/g, " ") || "no visible change"}`;
}

export default function AuditPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Audit />
    </Suspense>
  );
}

async function Audit() {
  const { supabase } = await requireAdmin();
  const [{ data: log }, { data: admins }] = await Promise.all([
    supabase.from("audit_log").select("id, at, actor, table_name, action, before, after").order("at", { ascending: false }).limit(200).returns<Entry[]>(),
    supabase.from("admins").select("user_id, full_name"),
  ]);
  const names = new Map((admins ?? []).map((a) => [a.user_id as string, a.full_name as string]));

  return (
    <>
      <PageTitle title="Activity log" description="Every change to the records: who made it and when. The latest 200 changes are shown." />
      <Card>
        <ul className="divide-y divide-line text-sm">
          {log?.map((e) => (
            <li key={e.id} className="grid gap-1 py-3 md:grid-cols-[170px_90px_1fr_auto] md:items-center md:gap-4">
              <span className="text-ink-muted">{formatDateTime(e.at)}</span>
              <span>
                <Badge tone={e.action === "DELETE" ? "crimson" : e.action === "INSERT" ? "green" : "gold"}>
                  {e.action === "INSERT" ? "added" : e.action === "UPDATE" ? "changed" : "deleted"}
                </Badge>
              </span>
              <span className="min-w-0 truncate">
                <span className="text-ink-muted">{e.table_name.replace(/_/g, " ")}</span> · {describe(e.before, e.after)}
              </span>
              <span className="text-ink-muted">{e.actor ? (names.get(e.actor) ?? "Another admin") : "System"}</span>
            </li>
          ))}
          {!log?.length && <li className="py-8 text-center text-ink-muted">No activity yet.</li>}
        </ul>
      </Card>
    </>
  );
}
