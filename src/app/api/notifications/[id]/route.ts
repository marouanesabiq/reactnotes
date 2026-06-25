import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const notifId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const notif = await prisma.notification.findUnique({ where: { id: notifId } });
  if (!notif || notif.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.notification.update({ where: { id: notifId }, data: { read: true } });

  return NextResponse.json({ message: "Marquée comme lue." });
}
