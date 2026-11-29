/**
 * Read API for the public site.
 * Reads from Supabase once it's connected (only published records, as a member of the public sees them),
 * and from the starter records in ./seed until then. Pages only call these functions.
 */
import { cacheLife, cacheTag } from "next/cache";
import * as seed from "./seed";
import { isSupabaseConfigured, storageUrl } from "./supabase/config";
import { createPublicClient } from "./supabase/server";
import type { Level, Milestone, Person, PersonRecord, Recognition, Tenure, TenureStatus } from "./types";

/** Rank of each office, following the FACSA constitution's order of hierarchy. */
const OFFICE_RANK: Record<string, number> = {
  President: 1,
  "Vice President": 2,
  "Auditor General": 3,
  "General Secretary": 4,
  "Assistant General Secretary": 5,
  "Public Relations Officer": 6,
  "Public Relations Officer II": 7,
  "Financial Secretary": 8,
  Treasurer: 9,
  "Social Director": 10,
  "Director of Socials": 10,
  "Sports Director": 11,
  "Director of Sports": 11,
  "Welfare Director": 12,
};

const LEVEL_RANK: Record<Level, number> = { union: 0, college: 1, faculty: 2, department: 3 };

export const LEVEL_LABEL: Record<Level, string> = {
  department: "LINCSSA",
  faculty: "FACSA · Faculty of Culture",
  college: "COHACSA · College of Humanities and Culture",
  union: "Students' Union",
};

export function officeRank(t: Pick<Tenure, "role" | "rank">) {
  return t.rank ?? OFFICE_RANK[t.role] ?? 50;
}

type Records = { people: Person[]; tenures: Tenure[]; recognitions: Recognition[]; milestones: Milestone[] };

type DbTenure = {
  status: TenureStatus;
  note: string | null;
  people: { slug: string } | null;
  positions: { title: string; level: Level; rank: number; body: string | null } | null;
  sessions: { label: string } | null;
};

async function loadFromSupabase(): Promise<Records> {
  const db = createPublicClient();
  const [people, tenures, recognitions, milestones] = await Promise.all([
    db.from("people").select("slug, name, honorific, alias, photo_path, bio").order("name"),
    db
      .from("tenures")
      .select("status, note, people!inner(slug), positions(title, level, rank, body), sessions(label)")
      .returns<DbTenure[]>(),
    db.from("recognitions").select("honour, citation, people!inner(slug)").returns<{ honour: string; citation: string | null; people: { slug: string } }[]>(),
    db
      .from("milestones")
      .select("title, description, sessions(label), milestone_people(people(slug))")
      .order("created_at")
      .returns<{ title: string; description: string | null; sessions: { label: string } | null; milestone_people: { people: { slug: string } | null }[] }[]>(),
  ]);
  const failed = people.error ?? tenures.error ?? recognitions.error ?? milestones.error;
  if (failed) throw new Error(`Could not load records: ${failed.message}`);

  return {
    people: (people.data ?? []).map((p) => ({
      slug: p.slug,
      name: p.name,
      honorific: p.honorific ?? undefined,
      alias: p.alias ?? undefined,
      bio: p.bio ?? undefined,
      photo: storageUrl("portraits", p.photo_path),
    })),
    tenures: (tenures.data ?? [])
      .filter((t) => t.people && t.positions)
      .map((t) => ({
        person: t.people!.slug,
        role: t.positions!.body ? `${t.positions!.title}, ${t.positions!.body}` : t.positions!.title,
        level: t.positions!.level,
        rank: t.positions!.rank,
        sessions: t.sessions ? [t.sessions.label] : [],
        status: t.status,
        note: t.note ?? undefined,
      })),
    recognitions: (recognitions.data ?? []).map((r) => ({
      person: r.people.slug,
      citation: r.citation ? `${r.honour}: ${r.citation}` : r.honour,
    })),
    milestones: (milestones.data ?? []).map((m) => ({
      title: m.title,
      description: m.description ?? "",
      session: m.sessions?.label,
      people: m.milestone_people.map((mp) => mp.people?.slug).filter((s): s is string => Boolean(s)),
    })),
  };
}

async function loadRecords(): Promise<Records> {
  "use cache";
  cacheLife("hours");
  cacheTag("records");
  if (isSupabaseConfigured) return loadFromSupabase();
  return { people: seed.people, tenures: seed.tenures, recognitions: seed.recognitions, milestones: seed.milestones };
}

function toRecord(db: Records, slug: string): PersonRecord | null {
  const person = db.people.find((p) => p.slug === slug);
  if (!person) return null;
  const tenures = db.tenures
    .filter((t) => t.person === slug)
    .sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || officeRank(a) - officeRank(b));
  const recognitions = db.recognitions.filter((r) => r.person === slug);
  return { ...person, tenures, recognitions };
}

export type CouncilSeat = { tenure: Tenure; person: PersonRecord };

/** The LINCSSA executive council (elect or serving), in constitutional order. */
export async function getCurrentCouncil(): Promise<CouncilSeat[]> {
  const db = await loadRecords();
  return db.tenures
    .filter((t) => t.level === "department" && t.status !== "former")
    .sort((a, b) => officeRank(a) - officeRank(b))
    .map((tenure) => ({ tenure, person: toRecord(db, tenure.person) }))
    .filter((s): s is CouncilSeat => s.person !== null);
}

/** Everyone with at least one former role or a recognition, strongest record first. */
export async function getPastLeaders(): Promise<PersonRecord[]> {
  const db = await loadRecords();
  const slugs = new Set([...db.tenures.filter((t) => t.status === "former").map((t) => t.person), ...db.recognitions.map((r) => r.person)]);
  const score = (p: PersonRecord) => Math.min(...p.tenures.map((t) => LEVEL_RANK[t.level] * 100 + officeRank(t)), 999);
  return [...slugs]
    .map((slug) => toRecord(db, slug))
    .filter((p): p is PersonRecord => p !== null)
    .sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name));
}

export async function getPerson(slug: string): Promise<PersonRecord | null> {
  return toRecord(await loadRecords(), slug);
}

export async function getAllPersonSlugs(): Promise<string[]> {
  return (await loadRecords()).people.map((p) => p.slug);
}

export async function getMilestones(): Promise<Milestone[]> {
  return (await loadRecords()).milestones;
}

/** "President-Elect" while not yet sworn in, otherwise the plain office title. */
export function roleLabel(t: Pick<Tenure, "role" | "status">) {
  return t.status === "elect" ? `${t.role}-Elect` : t.role;
}

export function displayName(p: { name: string; honorific?: string }) {
  return p.honorific ? `${p.honorific} ${p.name}` : p.name;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
