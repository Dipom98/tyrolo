import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const page = await prisma.creatorPage.findUnique({
    where: { slug },
    include: {
      links: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      workspace: {
        include: {
          products: {
            where: { isPublished: true },
          },
          socialAccounts: {
            where: { status: "CONNECTED" },
            select: { platform: true, handle: true, followersCount: true },
          },
        },
      },
    },
  });

  if (!page || !page.isPublished) {
    return NextResponse.json({ error: "Creator page not found" }, { status: 404 });
  }

  await prisma.creatorPage.update({
    where: { id: page.id },
    data: { viewsCount: { increment: 1 } },
  });

  return NextResponse.json({
    page: {
      id: page.id,
      slug: page.slug,
      displayName: page.displayName,
      headline: page.headline,
      bio: page.bio,
      accentColor: page.accentColor,
      viewsCount: page.viewsCount + 1,
      links: page.links,
      products: page.workspace.products,
      socialAccounts: page.workspace.socialAccounts,
    },
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const body = await req.json();
  const linkId = String(body.linkId || "");
  if (!linkId) return NextResponse.json({ error: "Missing linkId" }, { status: 400 });

  const page = await prisma.creatorPage.findUnique({ where: { slug } });
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.creatorPageLink.updateMany({
    where: { id: linkId, creatorPageId: page.id },
    data: { clicksCount: { increment: 1 } },
  });

  return NextResponse.json({ ok: true });
}
