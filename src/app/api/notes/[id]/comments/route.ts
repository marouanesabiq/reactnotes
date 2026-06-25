import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/notes/[id]/comments
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({ where: { id: noteId }, include: { sharings: true } });
  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const hasAccess = note.ownerId === userId || note.sharings.some((s) => s.userId === userId);
  if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { content } = await request.json();
  if (!content?.trim()) {
    return NextResponse.json({ error: "Le commentaire ne peut pas être vide." }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: { noteId, authorId: userId, content },
    include: { author: { select: { id: true, username: true } } },
  });

  return NextResponse.json(comment, { status: 201 });
}
