/** "Oluwole Shalom Oluwatosin" → "oluwole-shalom-oluwatosin", used for profile web addresses. */
export function slugify(name: string) {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
