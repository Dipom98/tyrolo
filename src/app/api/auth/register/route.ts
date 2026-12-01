import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  workspaceName: z.string().min(2).max(80).optional(),
  accountType: z.enum(["CREATOR", "BRAND"]).optional().default("CREATOR"),
  nicheCategory: z.string().min(2).max(60).optional(),
  companyName: z.string().min(2).max(100).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid name, email, and 8+ character password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const accountType = parsed.data.accountType ?? "CREATOR";
    const passwordHash = await hashPassword(parsed.data.password);
    const slugBase = (parsed.data.companyName || parsed.data.workspaceName || parsed.data.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase || "workspace"}-${Date.now().toString(36).slice(-4)}`;

    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
        role: accountType,
      },
    });

    const workspace = await prisma.workspace.create({
      data: {
        name:
          parsed.data.workspaceName ||
          parsed.data.companyName ||
          (accountType === "BRAND" ? `${parsed.data.name} Brand` : `${parsed.data.name}'s Studio`),
        slug,
        accountType,
        nicheCategory: parsed.data.nicheCategory || "Tech & SaaS",
        companyName: accountType === "BRAND" ? parsed.data.companyName || parsed.data.workspaceName || parsed.data.name : null,
        plan: accountType === "BRAND" ? "BRAND_FREE" : "FREE",
      },
    });

    await prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: user.id,
        email: user.email,
        name: user.name,
        role: "OWNER",
        status: "ACTIVE",
      },
    });

    if (accountType === "CREATOR") {
      await prisma.creatorPage.create({
        data: {
          workspaceId: workspace.id,
          slug,
          displayName: user.name,
          headline: "Digital Creator & Educator",
          bio: "Welcome to my official Tyrolo Creator Page.",
        },
      });
    }

    await prisma.notification.create({
      data: {
        workspaceId: workspace.id,
        title: accountType === "BRAND" ? "Welcome to Tyrolo Brand Portal" : "Welcome to Tyrolo",
        body:
          accountType === "BRAND"
            ? "Your free Brand account is ready. Post brand deals, launch clipping campaigns, and invite qualified creators."
            : "Your creator workspace is ready. Connect up to 3 accounts on Free, join the Community, or apply to Brand Deals.",
        category: "SYSTEM",
      },
    });

    await setSessionCookie(user.id, workspace.id, user.email);

    return NextResponse.json(
      {
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        workspaceId: workspace.id,
        accountType,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
