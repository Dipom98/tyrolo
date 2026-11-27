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

  if (body.kind === "SALE" && body.productId) {
    const product = await prisma.digitalProduct.findFirst({
      where: { id: String(body.productId), workspaceId },
    });
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    await prisma.digitalProduct.update({
      where: { id: product.id },
      data: { salesCount: { increment: 1 } },
    });

    const tx = await prisma.revenueTransaction.create({
      data: {
        workspaceId,
        source: product.productType === "SUBSCRIPTION" ? "SUBSCRIPTION" : "PRODUCT_SALE",
        description: `${product.title} (Manual / Simulated Sale)`,
        amountCents: product.priceCents,
      },
    });
    return NextResponse.json({ transaction: tx }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid monetisation item kind" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const auth = await getCurrentAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if (!id || !kind) return NextResponse.json({ error: "Missing kind or id" }, { status: 400 });

  if (kind === "PRODUCT") {
    await prisma.digitalProduct.deleteMany({ where: { id, workspaceId: auth.workspace.id } });
  } else if (kind === "SPONSORSHIP") {
    await prisma.sponsorship.deleteMany({ where: { id, workspaceId: auth.workspace.id } });
  }
  return NextResponse.json({ ok: true });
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
