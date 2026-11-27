import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const userCount = await prisma.user.count();
    return NextResponse.json({
      ok: true,
      database: "connected",
      userCount,
    });
  } catch (err: unknown) {
    const error = err as { code?: string; name?: string; message?: string };
    return NextResponse.json(
      {
        ok: false,
        name: error?.name ?? "UnknownError",
        code: error?.code ?? null,
        message: (error?.message ?? "Database check failed").slice(0, 300),
      },
      { status: 500 }
    );
  }
}
