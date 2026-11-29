"use server";

/**
 * Every write the admin can make. Each action re-checks the admin session, writes through
 * row-level security (so the database has the final say), then refreshes the public pages.
 */
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireSuperAdmin } from "./auth";
import { slugify } from "./slug";

export type ActionState = { error?: string; ok?: string };

const RECORDS_TAG = "records";

function text(form: FormData, key: string) {
  const v = String(form.get(key) ?? "").trim();
  return v === "" ? null : v;
}

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

async function uploadPortrait(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], slug: string, file: File) {
  if (!file.type.startsWith("image/")) throw new Error("The photo must be an image (JPG, PNG or WebP).");
  if (file.size > MAX_PHOTO_BYTES) throw new Error("The photo is larger than 8 MB. Please send a smaller copy.");
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${slug}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("portraits").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  return path;
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export async function savePerson(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const name = text(form, "name");
  if (!name) return { error: "Full name is required." };

  const slug = text(form, "slug") ?? slugify(name);
  const record = {
    name,
    slug,
    honorific: text(form, "honorific"),
    alias: text(form, "alias"),
    bio: text(form, "bio"),
    graduation_set: text(form, "graduation_set"),
    is_published: form.get("is_published") === "on",
    photo_consent: form.get("photo_consent") === "on",
  };

  let createdId: string | null = null;
  try {
    const photo = form.get("photo");
    const photoPath = photo instanceof File && photo.size > 0 ? await uploadPortrait(supabase, slug, photo) : undefined;
    const row = photoPath ? { ...record, photo_path: photoPath } : record;

    const { data, error } = id
      ? await supabase.from("people").update(row).eq("id", id).select("id").single()
      : await supabase.from("people").insert(row).select("id").single();
    if (error) {
      return { error: error.code === "23505" ? "Another person already uses that web address (slug)." : error.message };
    }

    const { error: privError } = await supabase.from("people_private").upsert({
      person_id: data.id,
      matric_no: text(form, "matric_no"),
      phone: text(form, "phone"),
      email: text(form, "email"),
      notes: text(form, "notes"),
    });
    if (privError) return { error: privError.message };
    if (!id) createdId = data.id;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }

  updateTag(RECORDS_TAG);
  if (createdId) redirect(`/admin/people/${createdId}?saved=1`);
  return { ok: "Saved." };
}

export async function archivePerson(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  if (!id) return;
  await supabase.from("people").update({ deleted_at: new Date().toISOString(), is_published: false }).eq("id", id);
  updateTag(RECORDS_TAG);
  redirect("/admin/people?archived=1");
}

export async function restorePerson(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  if (!id) return;
  await supabase.from("people").update({ deleted_at: null }).eq("id", id);
  updateTag(RECORDS_TAG);
}

// ---------------------------------------------------------------------------
// Roles held (tenures)
// ---------------------------------------------------------------------------

export async function addTenure(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const personId = text(form, "person_id");
  const positionId = text(form, "position_id");
  if (!personId || !positionId) return { error: "Choose a role." };

  const { error } = await supabase.from("tenures").insert({
    person_id: personId,
    position_id: positionId,
    session_id: text(form, "session_id"),
    status: text(form, "status") ?? "former",
    note: text(form, "note"),
  });
  if (error) return { error: error.message };
  updateTag(RECORDS_TAG);
  return { ok: "Role added." };
}

export async function removeTenure(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  if (!id) return;
  await supabase.from("tenures").update({ deleted_at: new Date().toISOString() }).eq("id", id);
  updateTag(RECORDS_TAG);
}

export async function addPosition(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const title = text(form, "title");
  if (!title) return { error: "Enter the office title." };
  const { error } = await supabase.from("positions").insert({
    title,
    level: text(form, "level") ?? "department",
    kind: text(form, "kind") ?? "executive",
    body: text(form, "body"),
    rank: Number(text(form, "rank") ?? 50),
  });
  if (error) return { error: error.code === "23505" ? "That office already exists." : error.message };
  updateTag(RECORDS_TAG);
  return { ok: "Office added." };
}

// ---------------------------------------------------------------------------
// Sessions and handover
// ---------------------------------------------------------------------------

export async function saveSession(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const label = text(form, "label");
  if (!label) return { error: "Enter the session, e.g. 2025/2026." };
  const row = { label, starts_on: text(form, "starts_on"), ends_on: text(form, "ends_on") };
  const { error } = id ? await supabase.from("sessions").update(row).eq("id", id) : await supabase.from("sessions").insert(row);
  if (error) return { error: error.code === "23505" ? "That session already exists." : error.message };
  updateTag(RECORDS_TAG);
  return { ok: id ? "Session updated." : "Session added." };
}

export async function makeSessionCurrent(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  if (!id) return;
  await supabase.rpc("set_current_session", { p_session: id });
  updateTag(RECORDS_TAG);
}

export async function swearInCouncil(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("swear_in_current_council", {
    p_sworn_in_on: text(form, "sworn_in_on") ?? new Date().toISOString().slice(0, 10),
  });
  if (error) return { error: error.message };
  updateTag(RECORDS_TAG);
  return { ok: `Sworn in: ${data} officer${data === 1 ? "" : "s"} are now serving.` };
}

// ---------------------------------------------------------------------------
// Milestones
// ---------------------------------------------------------------------------

export async function saveMilestone(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const title = text(form, "title");
  if (!title) return { error: "Enter a title." };
  const row = {
    title,
    description: text(form, "description"),
    session_id: text(form, "session_id"),
    is_published: form.get("is_published") === "on",
  };
  const { data, error } = id
    ? await supabase.from("milestones").update(row).eq("id", id).select("id").single()
    : await supabase.from("milestones").insert(row).select("id").single();
  if (error) return { error: error.message };

  const people = form.getAll("people").map(String).filter(Boolean);
  await supabase.from("milestone_people").delete().eq("milestone_id", data.id);
  if (people.length) {
    const { error: linkError } = await supabase
      .from("milestone_people")
      .insert(people.map((person_id) => ({ milestone_id: data.id, person_id })));
    if (linkError) return { error: linkError.message };
  }
  updateTag(RECORDS_TAG);
  return { ok: id ? "Milestone updated." : "Milestone added." };
}

export async function archiveMilestone(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  if (!id) return;
  await supabase.from("milestones").update({ deleted_at: new Date().toISOString(), is_published: false }).eq("id", id);
  updateTag(RECORDS_TAG);
}

// ---------------------------------------------------------------------------
// Admins
// ---------------------------------------------------------------------------

export async function addAdmin(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireSuperAdmin();
  const email = text(form, "email");
  const fullName = text(form, "full_name");
  if (!email || !fullName) return { error: "Enter their name and email." };
  const { error } = await supabase.rpc("add_admin_by_email", {
    p_email: email,
    p_full_name: fullName,
    p_role: text(form, "role") ?? "editor",
  });
  if (error) return { error: error.message };
  return { ok: `${fullName} can now sign in to the admin.` };
}

export async function removeAdmin(form: FormData) {
  const { supabase, userId } = await requireSuperAdmin();
  const id = text(form, "user_id");
  if (!id || id === userId) return; // never lock yourself out
  await supabase.from("admins").delete().eq("user_id", id);
}
