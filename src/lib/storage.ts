import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

export const VEHICLE_IMAGE_BUCKET = "vehicle-images";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

let client: SupabaseClient | null | undefined;

const FETCH_ATTEMPTS = 3;

/**
 * Retries transient network failures ("fetch failed": connect timeouts, resets)
 * so one slow request does not fail an admin's upload. HTTP error responses
 * are returned as-is. Request bodies are Buffers/strings, so replaying is safe.
 */
const fetchWithRetry: typeof fetch = async (input, init) => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    try {
      return await fetch(input, init);
    } catch (error) {
      lastError = error;
      if (init?.signal?.aborted) throw error;
      if (attempt < FETCH_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
      }
    }
  }
  throw lastError;
};

function getSupabaseAdmin(): SupabaseClient | null {
  if (client !== undefined) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !key) {
    client = null;
    return client;
  }

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fetchWithRetry },
  });
  return client;
}

export function isVehicleImageStorageConfigured(): boolean {
  return getSupabaseAdmin() !== null;
}

export function getVehicleImageHost(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

function extensionFor(type: string, filename: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  if (type === "image/gif") return "gif";
  if (type === "image/jpeg") return "jpg";
  const fromName = filename.split(".").pop()?.toLowerCase();
  if (fromName && ["jpg", "jpeg", "png", "webp", "gif"].includes(fromName)) {
    return fromName === "jpeg" ? "jpg" : fromName;
  }
  return "jpg";
}

async function ensureBucket(supabase: SupabaseClient) {
  const { data: buckets } = await supabase.storage.listBuckets();
  if (buckets?.some((bucket) => bucket.name === VEHICLE_IMAGE_BUCKET)) {
    return;
  }

  const { error } = await supabase.storage.createBucket(VEHICLE_IMAGE_BUCKET, {
    public: true,
    fileSizeLimit: MAX_BYTES,
    allowedMimeTypes: [...ALLOWED_TYPES],
  });

  // Race: another request may have created it.
  if (error && !/already exists|duplicate/i.test(error.message)) {
    throw new Error(`Could not prepare image storage: ${error.message}`);
  }
}

function friendlyStorageError(message: string): string {
  if (/fetch failed|network|timeout|ECONN|ENOTFOUND/i.test(message)) {
    return "Could not reach image storage. Check your internet connection and try again.";
  }
  return message;
}

export type UploadPublicImageResult =
  | { ok: true; publicUrl: string; path: string }
  | { ok: false; error: string };

export type UploadVehicleImageResult = UploadPublicImageResult;

function sanitizeUploadFolder(folder: string): string {
  return folder
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.\./g, "")
    .replace(/\/+/g, "/");
}

/** Uploads an image to the public Supabase bucket under `folder` (e.g. `gallery`). */
export async function uploadPublicImage(
  file: File,
  folder: string,
): Promise<UploadPublicImageResult> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      ok: false,
      error:
        "Image upload is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Use a JPG, PNG, WEBP or GIF image.",
    };
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return {
      ok: false,
      error: "Image must be under 5 MB.",
    };
  }

  const baseFolder = sanitizeUploadFolder(folder);
  if (!baseFolder) {
    return { ok: false, error: "Invalid upload folder." };
  }

  try {
    const ext = extensionFor(file.type, file.name);
    const path = `${baseFolder}/${new Date().getUTCFullYear()}/${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const upload = () =>
      supabase.storage.from(VEHICLE_IMAGE_BUCKET).upload(path, buffer, {
        contentType: file.type,
        upsert: false,
        cacheControl: "31536000",
      });

    // Upload straight away; only create the bucket the first time it's missing.
    let { error } = await upload();
    if (error && /bucket not found/i.test(error.message)) {
      await ensureBucket(supabase);
      ({ error } = await upload());
    }

    if (error) {
      return { ok: false, error: friendlyStorageError(error.message) };
    }

    const { data } = supabase.storage
      .from(VEHICLE_IMAGE_BUCKET)
      .getPublicUrl(path);

    return { ok: true, publicUrl: data.publicUrl, path };
  } catch (error) {
    console.error("[public-image-upload]", error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? friendlyStorageError(error.message)
          : "Could not upload the image. Please try again.",
    };
  }
}

/** Uploads a vehicle photo to the public Supabase bucket and returns its URL. */
export async function uploadVehicleImage(
  file: File,
): Promise<UploadVehicleImageResult> {
  return uploadPublicImage(file, "vehicles");
}

function storagePathFromPublicUrl(
  imageUrl: string,
): string | null {
  const marker = `/object/public/${VEHICLE_IMAGE_BUCKET}/`;
  const index = imageUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(imageUrl.slice(index + marker.length));
}

/** Best-effort delete. Ignores missing files and unconfigured storage. */
export async function deletePublicImageByUrl(
  imageUrl: string | null | undefined,
): Promise<void> {
  if (!imageUrl) return;
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  try {
    const path = storagePathFromPublicUrl(imageUrl);
    if (!path) return;
    await supabase.storage.from(VEHICLE_IMAGE_BUCKET).remove([path]);
  } catch (error) {
    console.error("[public-image-delete]", error);
  }
}

/** Best-effort delete for vehicle images (alias). */
export async function deleteVehicleImageByUrl(
  imageUrl: string | null | undefined,
): Promise<void> {
  if (!imageUrl) return;
  const path = storagePathFromPublicUrl(imageUrl);
  if (path && !path.startsWith("vehicles/")) return;
  await deletePublicImageByUrl(imageUrl);
}
