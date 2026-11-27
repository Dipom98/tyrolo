import { NextResponse } from "next/server";
import { getCurrentAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspaceId = auth.workspace.id;
  const [products, sponsorships, transactions] = await Promise.all([
    prisma.digitalProduct.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" } }),
    prisma.sponsorship.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" } }),
    prisma.revenueTransaction.findMany({ where: { workspaceId }, orderBy: { occurredAt: "desc" } }),
  ]);

  const totalRevenueCents = transactions.reduce((sum, t) => sum + t.amountCents, 0);
  return NextResponse.json({ products, sponsorships, transactions, totalRevenueCents });
}

export async function POST(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const workspaceId = auth.workspace.id;

  if (body.kind === "PRODUCT") {
    const product = await prisma.digitalProduct.create({
      data: {
        workspaceId,
        title: String(body.title || "Untitled Product"),
        description: String(body.description || ""),
        priceCents: Math.round(Number(body.priceDollars || 19) * 100),
        productType: String(body.productType || "DIGITAL_DOWNLOAD"),
        isPublished: true,
      },
    });
    return NextResponse.json({ product }, { status: 201 });
  }

  if (body.kind === "SPONSORSHIP") {
    const sponsorship = await prisma.sponsorship.create({
      data: {
        workspaceId,
        brandName: String(body.brandName || "Brand"),
        campaignName: String(body.campaignName || "Campaign"),
        amountCents: Math.round(Number(body.amountDollars || 1000) * 100),
        status: String(body.status || "LEAD"),
        deliverables: String(body.deliverables || "1x Integration"),
      },
    });
    return NextResponse.json({ sponsorship }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid monetisation item kind" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (body.kind === "SPONSORSHIP" && body.id) {
    await prisma.sponsorship.updateMany({
      where: { id: String(body.id), workspaceId: auth.workspace.id },
      data: { status: String(body.status) },
    });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Invalid update" }, { status: 400 });
}
