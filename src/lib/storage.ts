import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * File storage for uploads (blog/gallery images, resumes).
 * Blog uploads prefer the BLOG_UPLOADS R2 bucket when configured.
 *
 * - On Cloudflare Workers: stored in the Workers KV namespace bound as `UPLOADS`
 *   (max 25 MB per value; uploads are capped at 10 MB by the routes).
 * - Local dev (`next dev` / `next start`): stored on disk in `.local-uploads/`.
 *
 * Files are served by `GET /api/files/[...key]`. Keys in PRIVATE_FOLDERS
 * (resumes) require an HR/root admin session to read.
 */

export const UPLOAD_FOLDERS = ["blogs", "gallery", "content", "resumes"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const PRIVATE_FOLDERS: readonly UploadFolder[] = ["resumes"];

const LOCAL_DIR = ".local-uploads";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot).toLowerCase();
}

export function contentTypeFor(key: string): string {
  return CONTENT_TYPES[getExtension(key)] ?? "application/octet-stream";
}

/** Returns the folder for a key, or null if the key is malformed or unsafe. */
export function parseKey(key: string): UploadFolder | null {
  const parts = key.split("/");
  if (parts.length !== 2) return null;
  const [folder, name] = parts;
  if (!(UPLOAD_FOLDERS as readonly string[]).includes(folder)) return null;
  if (!/^[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(name)) return null;
  return folder as UploadFolder;
}

export function isPrivateFolder(folder: UploadFolder): boolean {
  return PRIVATE_FOLDERS.includes(folder);
}

interface UploadMetadata {
  size: number;
  originalName: string;
}

/** The subset of the Workers KV binding API used here. */
interface UploadsKV {
  delete(key: string): Promise<void>;
  put(
    key: string,
    value: ArrayBuffer,
    options?: { metadata?: UploadMetadata }
  ): Promise<void>;
  getWithMetadata(
    key: string,
    options: { type: "stream" }
  ): Promise<{ value: ReadableStream | null; metadata: UploadMetadata | null }>;
}

interface UploadsBucket {
  delete(key: string): Promise<void>;
  put(key: string, value: ArrayBuffer): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; size: number } | null>;
}

interface UploadBindings {
  BLOG_UPLOADS?: UploadsBucket;
  RESUME_UPLOADS?: UploadsBucket;
  UPLOADS?: UploadsKV;
}

/** Thrown on Cloudflare when the required storage binding is missing. */
export class StorageNotConfiguredError extends Error {
  constructor(folder: UploadFolder) {
    super(folder === "blogs"
      ? "Blog image storage is unavailable. Bind an R2 bucket as BLOG_UPLOADS or a KV namespace as UPLOADS."
      : "File storage is unavailable. Bind a KV namespace as UPLOADS.");
    this.name = "StorageNotConfiguredError";
  }
}

/** True inside the Cloudflare Workers runtime, where there is no writable disk. */
function isWorkersRuntime(): boolean {
  return typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
}

function getUploadBindings(): UploadBindings | null {
  try {
    return getCloudflareContext().env as unknown as UploadBindings;
  } catch {
    return null;
  }
}

function uploadBucket(bindings: UploadBindings | null, folder: UploadFolder | null) {
  if (folder === "blogs") return bindings?.BLOG_UPLOADS;
  if (folder === "resumes") return bindings?.RESUME_UPLOADS;
}

export async function deleteStoredFile(key: string): Promise<void> {
  const folder = parseKey(key);
  if (!folder) return;
  const bindings = getUploadBindings();
  const bucket = uploadBucket(bindings, folder);
  if (bucket) await bucket.delete(key);
  else if (bindings?.UPLOADS) await bindings.UPLOADS.delete(key);
  else if (!bindings && !isWorkersRuntime()) {
    const { unlink } = await import("node:fs/promises");
    const path = await import("node:path");
    await unlink(path.join(process.cwd(), LOCAL_DIR, key));
  }
}

/** Stores a file and returns its public path (e.g. `/api/files/blogs/123-photo.jpg`). */
export async function storeFile(folder: UploadFolder, file: File): Promise<string> {
  const ext = getExtension(file.name);
  const base = file.name
    .slice(0, file.name.length - ext.length)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40) || "file";
  const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${base}${ext}`;
  const bytes = await file.arrayBuffer();

  const bindings = getUploadBindings();
  const bucket = uploadBucket(bindings, folder);
  if (bucket) {
    await bucket.put(key, bytes);
  } else if (bindings?.UPLOADS) {
    await bindings.UPLOADS.put(key, bytes, {
      metadata: { size: bytes.byteLength, originalName: file.name.slice(0, 200) },
    });
  } else if (bindings || isWorkersRuntime()) {
    throw new StorageNotConfiguredError(folder);
  } else {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = path.join(process.cwd(), LOCAL_DIR, key);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, new Uint8Array(bytes));
  }

  return `/api/files/${key}`;
}

/** Reads a stored file. Returns null if it doesn't exist. */
export async function readFile(
  key: string
): Promise<{ body: ReadableStream | Uint8Array; size: number | null } | null> {
  const bindings = getUploadBindings();
  const bucket = uploadBucket(bindings, parseKey(key));
  if (bucket) {
    const object = await bucket.get(key);
    if (object) return { body: object.body, size: object.size };
  }

  if (bindings?.UPLOADS) {
    const { value, metadata } = await bindings.UPLOADS.getWithMetadata(key, { type: "stream" });
    if (!value) return null;
    return { body: value, size: metadata?.size ?? null };
  }
  if (bindings || isWorkersRuntime()) return null;

  try {
    const { readFile: fsReadFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const data = await fsReadFile(path.join(process.cwd(), LOCAL_DIR, key));
    return { body: new Uint8Array(data), size: data.byteLength };
  } catch {
    return null;
  }
}
