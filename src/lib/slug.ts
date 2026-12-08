/** Shared slug helpers for admin-created content. */

export function slugify(input: string): string {
  const slug = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  return slug || "item";
}

/**
 * Returns `base` if free, otherwise `base-2`, `base-3`, …
 */
export async function allocateUniqueSlug(
  base: string,
  isTaken: (slug: string) => Promise<boolean>,
): Promise<string> {
  const root = slugify(base);
  if (!(await isTaken(root))) return root;

  for (let i = 2; i < 100; i += 1) {
    const candidate = `${root.slice(0, 110)}-${i}`;
    if (!(await isTaken(candidate))) return candidate;
  }

  return `${root.slice(0, 100)}-${Date.now()}`;
}
