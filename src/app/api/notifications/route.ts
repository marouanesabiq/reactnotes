import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);

  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: 20,
  });

  return NextResponse.json(notifications);
}
