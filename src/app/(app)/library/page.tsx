"use client";

import React, { useEffect, useState } from "react";
import { Upload, FolderPlus, Search, Film, Image as ImageIcon, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

interface Folder {
  id: string;
  name: string;
  color: string;
}

interface Asset {
  id: string;
  title: string;
  fileName: string;
  publicUrl: string;
  mediaType: string;
  sizeBytes: number;
  tags: string;
  folder: Folder | null;
}

export default function LibraryPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadTags, setUploadTags] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function load() {
    const params = new URLSearchParams();
    if (activeFolder) params.set("folderId", activeFolder);
    if (typeFilter !== "ALL") params.set("type", typeFilter);
    if (search.trim()) params.set("q", search.trim());

    const res = await fetch(`/api/media?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setFolders(d.folders || []);
      setAssets(d.assets || []);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFolder, typeFilter]);

  async function createFolder(e: React.FormEvent) {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_FOLDER", name: newFolderName }),
    });
    setNewFolderName("");
    await load();
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    setUploadError(null);
    const fd = new FormData();
    fd.append("file", uploadFile);
    fd.append("title", uploadTitle || uploadFile.name);
    fd.append("tags", uploadTags);
    if (activeFolder) fd.append("folderId", activeFolder);

    const res = await fetch("/api/media", { method: "POST", body: fd });
    setUploading(false);
    if (res.ok) {
      setUploadFile(null);
      setUploadTitle("");
      setUploadTags("");
      await load();
    } else {
      const err = await res.json().catch(() => ({}));
      setUploadError(err.error || "Unable to upload media.");
    }
  }

  async function deleteAsset(id: string) {
    await fetch(`/api/media?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <AppShell
      title="Content Library"
      subtitle="Central S3-compatible media storage with folders, search, and reusable assets."
    >
      {uploadError && (
        <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          {uploadError}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-4">
        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Folders
            </h2>
            <div className="space-y-1">
              <button
                onClick={() => setActiveFolder("")}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium ${
                  activeFolder === ""
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-400 hover:bg-zinc-950"
                }`}
              >
                All Assets
              </button>
              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveFolder(f.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium ${
                    activeFolder === f.id
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-400 hover:bg-zinc-950"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: f.color }}
                  />
                  {f.name}
                </button>
              ))}
            </div>
            <form onSubmit={createFolder} className="mt-3 flex gap-1.5">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="New folder…"
                className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
              />
              <Button type="submit" size="sm" variant="secondary">
                <FolderPlus className="h-3.5 w-3.5" />
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Upload Media
            </h2>
            <form onSubmit={handleUpload} className="space-y-2.5">
              <input
                type="file"
                accept="video/*,image/*,audio/*"
                required
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs text-zinc-400 file:mr-2 file:rounded-md file:border-0 file:bg-zinc-900 file:px-2.5 file:py-1 file:text-xs file:text-[#A78BFA]"
              />
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Asset title"
                className="w-full rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={uploadTags}
                onChange={(e) => setUploadTags(e.target.value)}
                placeholder="Tags (comma separated)"
                className="w-full rounded-lg border border-zinc-800 bg-black px-2.5 py-1.5 text-xs text-white"
              />
              <Button type="submit" size="sm" disabled={uploading} className="w-full">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading…" : "Upload to Library"}
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && load()}
                placeholder="Search media by title…"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-1.5 pl-8 pr-3 text-xs text-white"
              />
            </div>
            <div className="flex gap-1.5">
              {["ALL", "VIDEO", "IMAGE"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    typeFilter === t
                      ? "border-white bg-zinc-900 text-white"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => (
              <Card key={asset.id} className="overflow-hidden">
                <div className="flex h-36 items-center justify-center bg-black border-b border-zinc-800">
                  {asset.mediaType === "IMAGE" && !asset.publicUrl.startsWith("/api/media/demo/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.publicUrl}
                      alt={asset.title}
                      className="h-full w-full object-cover"
                    />
                  ) : asset.mediaType === "VIDEO" ? (
                    <Film className="h-10 w-10 text-zinc-500" />
                  ) : (
                    <ImageIcon className="h-10 w-10 text-zinc-200/70" />
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="truncate text-sm font-medium text-white">{asset.title}</div>
                    <button
                      onClick={() => deleteAsset(asset.id)}
                      className="text-zinc-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-400">
                    {(asset.sizeBytes / (1024 * 1024)).toFixed(2)} MB · {asset.fileName}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    <Badge variant="cyan">{asset.mediaType}</Badge>
                    {asset.folder && <Badge variant="default">{asset.folder.name}</Badge>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
