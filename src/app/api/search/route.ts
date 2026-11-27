import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ results: [] });

  const workspaceId = auth.workspace.id;
  const [posts, assets, products, automations] = await Promise.all([
    prisma.contentPost.findMany({
      where: { workspaceId, title: { contains: q } },
      take: 4,
    }),
    prisma.mediaAsset.findMany({
      where: { workspaceId, title: { contains: q } },
      take: 4,
    }),
    prisma.digitalProduct.findMany({
      where: { workspaceId, title: { contains: q } },
      take: 4,
    }),
    prisma.automationRule.findMany({
      where: { workspaceId, name: { contains: q } },
      take: 4,
    }),
  ]);

  const results = [
    ...posts.map((p) => ({ type: "Post", id: p.id, title: p.title, href: "/publishing" })),
    ...assets.map((a) => ({ type: "Media", id: a.id, title: a.title, href: "/library" })),
    ...products.map((pr) => ({ type: "Product", id: pr.id, title: pr.title, href: "/monetisation" })),
    ...automations.map((au) => ({ type: "Automation", id: au.id, title: au.name, href: "/automation" })),
  ];

  return NextResponse.json({ results });
}
