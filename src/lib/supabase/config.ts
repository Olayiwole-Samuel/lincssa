export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False until the Supabase keys are added to .env.local. The site then runs on the starter records. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Public URL for a stored file, or the path itself for files shipped in /public (e.g. "/photos/x.jpg"). */
export function storageUrl(bucket: "portraits" | "documents", path: string | null | undefined) {
  if (!path) return undefined;
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}
