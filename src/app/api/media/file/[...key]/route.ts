import { NextResponse } from "next/server";
import { readStoredFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  const storageKey = key.join("/");
  const data = await readStoredFile(storageKey);

  if (!data) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const ext = storageKey.split(".").pop()?.toLowerCase() ?? "";
  const contentType =
    ext === "mp4"
      ? "video/mp4"
      : ext === "webm"
        ? "video/webm"
        : ext === "png"
          ? "image/png"
          : ext === "jpg" || ext === "jpeg"
            ? "image/jpeg"
            : "application/octet-stream";

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
