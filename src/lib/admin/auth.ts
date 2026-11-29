import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

export type AdminRole = "super_admin" | "editor";

export type AdminContext = {
  supabase: Awaited<ReturnType<typeof createSessionClient>>;
  userId: string;
  email: string;
  fullName: string;
  role: AdminRole;
};

/**
 * Every admin page and Server Action starts here.
 * Signed out → login page. Signed in but not on the admins list → login page with a message.
 * The database enforces the same rule through row-level security, so this is a second lock, not the only one.
 */
export async function requireAdmin(): Promise<AdminContext> {
  if (!isSupabaseConfigured) redirect("/admin/setup");
  // Admin pages are always per-request: never prerendered or shared between visitors.
  await connection();
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase.from("admins").select("full_name, role").eq("user_id", user.id).maybeSingle();
  if (!admin) redirect("/admin/login?error=not-admin");

  return { supabase, userId: user.id, email: user.email ?? "", fullName: admin.full_name, role: admin.role };
}

export async function requireSuperAdmin(): Promise<AdminContext> {
  const ctx = await requireAdmin();
  if (ctx.role !== "super_admin") redirect("/admin?error=super-admin-only");
  return ctx;
}
