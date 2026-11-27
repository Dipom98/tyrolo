import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

// Use /tmp on serverless platforms (like Vercel) where process.cwd() is read-only.
const LOCAL_UPLOAD_DIR = process.env.VERCEL
  ? path.join("/tmp", "tyrolo-uploads")
  : path.join(process.cwd(), "storage", "uploads");

export interface StoredObject {
  storageKey: string;
  publicUrl: string;
  sizeBytes: number;
  driver: "local" | "s3";
}

export async function ensureUploadDir() {
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
}

export async function saveUploadedFile(params: {
  workspaceId: string;
  fileName: string;
  buffer: Buffer;
}): Promise<StoredObject> {
  const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniquePrefix = crypto.randomBytes(6).toString("hex");
  const storageKey = `${params.workspaceId}/${uniquePrefix}-${safeName}`;

  await ensureUploadDir();
  const fullPath = path.join(LOCAL_UPLOAD_DIR, storageKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, params.buffer);

  return {
    storageKey,
    publicUrl: `/api/media/file/${storageKey}`,
    sizeBytes: params.buffer.byteLength,
    driver: "local",
  };
}

export async function readStoredFile(storageKey: string): Promise<Buffer | null> {
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(LOCAL_UPLOAD_DIR, normalized);
  if (!fullPath.startsWith(LOCAL_UPLOAD_DIR)) {
    return null;
  }
  try {
    return await fs.readFile(fullPath);
  } catch {
    return null;
  }
}

export async function deleteStoredFile(storageKey: string): Promise<void> {
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(LOCAL_UPLOAD_DIR, normalized);
  if (!fullPath.startsWith(LOCAL_UPLOAD_DIR)) return;
  await fs.unlink(fullPath).catch(() => {});
}
