import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  workspaceName: z.string().min(2).max(80).optional(),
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

    const passwordHash = await hashPassword(parsed.data.password);
    const slugBase = (parsed.data.workspaceName || parsed.data.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase || "creator"}-${Date.now().toString(36).slice(-4)}`;

    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
      },
    });

    const workspace = await prisma.workspace.create({
      data: {
        name: parsed.data.workspaceName || `${parsed.data.name}'s Studio`,
        slug,
        plan: "FREE",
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

    await prisma.creatorPage.create({
      data: {
        workspaceId: workspace.id,
        slug,
        displayName: user.name,
        headline: "Digital Creator & Educator",
        bio: "Welcome to my official Tyrolo Creator Page.",
      },
    });

    await prisma.notification.create({
      data: {
        workspaceId: workspace.id,
        title: "Welcome to Tyrolo",
        body: "Your creator workspace is ready. Connect a social account or upload your first media asset.",
        category: "SYSTEM",
      },
    });

    await setSessionCookie(user.id, workspace.id, user.email);

    return NextResponse.json(
      {
        user: { id: user.id, email: user.email, name: user.name },
        workspaceId: workspace.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
