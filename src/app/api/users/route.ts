import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/users - List users (for sharing)
export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  const users = await prisma.user.findMany({
    where: {
      id: { not: userId },
      isActive: true,
      ...(q && { username: { contains: q } }),
    },
    select: { id: true, username: true, email: true },
    take: 20,
  });

  return NextResponse.json(users);
}
