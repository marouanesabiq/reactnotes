import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/folders
export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);

  const folders = await prisma.folder.findMany({
    where: { ownerId: userId },
    include: {
      _count: { select: { notes: true } },
      notes: {
        include: { note: { select: { dateModification: true } } },
        orderBy: { note: { dateModification: "desc" } },
        take: 1,
      },
    },
    orderBy: { id: "desc" },
  });

  return NextResponse.json(folders);
}

// POST /api/folders
export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);
  const { name } = await request.json();

  if (!name?.trim()) {
    return NextResponse.json({ error: "Le nom est requis." }, { status: 400 });
  }

  const folder = await prisma.folder.create({
    data: { name: name.trim(), ownerId: userId },
  });

  return NextResponse.json(folder, { status: 201 });
}
