import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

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

function getS3Config() {
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !accessKeyId || !secretAccessKey) return null;

  return {
    bucket,
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    accessKeyId,
    secretAccessKey,
  };
}

function createS3Client() {
  const cfg = getS3Config();
  if (!cfg) return null;

  return {
    bucket: cfg.bucket,
    client: new S3Client({
      region: cfg.region,
      ...(cfg.endpoint ? { endpoint: cfg.endpoint, forcePathStyle: true } : {}),
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    }),
  };
}

export async function ensureUploadDir() {
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
}

export async function saveUploadedFile(params: {
  workspaceId: string;
  fileName: string;
  buffer: Buffer;
  contentType?: string;
}): Promise<StoredObject> {
  const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniquePrefix = crypto.randomBytes(6).toString("hex");
  const storageKey = `${params.workspaceId}/${uniquePrefix}-${safeName}`;

  const s3 = createS3Client();
  if (s3) {
    await s3.client.send(
      new PutObjectCommand({
        Bucket: s3.bucket,
        Key: storageKey,
        Body: params.buffer,
        ContentType: params.contentType || "application/octet-stream",
      })
    );
    return {
      storageKey,
      publicUrl: `/api/media/file/${storageKey}`,
      sizeBytes: params.buffer.byteLength,
      driver: "s3",
    };
  }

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
  const s3 = createS3Client();
  if (s3) {
    try {
      const resp = await s3.client.send(
        new GetObjectCommand({ Bucket: s3.bucket, Key: storageKey })
      );
      if (!resp.Body) return null;
      const bytes = await resp.Body.transformToByteArray();
      return Buffer.from(bytes);
    } catch {
      return null;
    }
  }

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
  const s3 = createS3Client();
  if (s3) {
    await s3.client
      .send(new DeleteObjectCommand({ Bucket: s3.bucket, Key: storageKey }))
      .catch(() => {});
    return;
  }

  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(LOCAL_UPLOAD_DIR, normalized);
  if (!fullPath.startsWith(LOCAL_UPLOAD_DIR)) return;
  await fs.unlink(fullPath).catch(() => {});
}
