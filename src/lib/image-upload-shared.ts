/** Client-safe image upload limits. Keep in sync with `src/lib/storage.ts`. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

/** Returns an error message for an unusable file, or null if it is fine. */
export function validateImageFile(file: File): string | null {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Use a JPG, PNG, WEBP or GIF image.";
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return "Image must be under 5 MB.";
  }
  return null;
}
