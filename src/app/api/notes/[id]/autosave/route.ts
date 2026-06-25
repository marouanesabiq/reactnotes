import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/notes/[id]/autosave
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (note.ownerId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { title, content } = await request.json();

  await prisma.note.update({
    where: { id: noteId },
    data: { title: title ?? note.title, content: content ?? note.content },
  });

  return NextResponse.json({ status: "success" });
}
