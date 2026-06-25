import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isSuperuser = (session.user as Record<string, unknown>).isSuperuser;
  if (!isSuperuser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [totalNotes, totalUsers, recentNotes, activeUsers] = await Promise.all([
    prisma.note.count(),
    prisma.user.count(),
    prisma.note.findMany({
      orderBy: { dateCreation: "desc" },
      take: 10,
      include: { owner: { select: { username: true } } },
    }),
    prisma.user.findMany({
      orderBy: { notes: { _count: "desc" } },
      take: 5,
      select: { username: true, _count: { select: { notes: true } } },
    }),
  ]);

  const recentActivities = await prisma.notification.findMany({
    orderBy: { date: "desc" },
    take: 20,
    include: { user: { select: { username: true } } },
  });

  return NextResponse.json({
    totalNotes,
    totalUsers,
    recentNotes,
    activeUsers,
    recentActivities,
  });
}
