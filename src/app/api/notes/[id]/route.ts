import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/notes/[id]
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: {
      owner: { select: { id: true, username: true } },
      comments: {
        orderBy: { dateCommentaire: "desc" },
        include: { author: { select: { id: true, username: true } } },
      },
      noteTags: { include: { tag: true } },
      folders: { include: { folder: true } },
      sharings: { include: { user: { select: { id: true, username: true } } } },
      _count: { select: { versions: true } },
    },
  });

  if (!note) return NextResponse.json({ error: "Note introuvable." }, { status: 404 });

  // Check access
  const isOwner = note.ownerId === userId;
  const hasSharing = note.sharings.some((s) => s.userId === userId);

  if (!isOwner && !hasSharing) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  const canEdit = isOwner || note.sharings.some((s) => s.userId === userId && s.permission === "E");

  return NextResponse.json({ ...note, canEdit });
}

// PUT /api/notes/[id]
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({ where: { id: noteId }, include: { sharings: true } });
  if (!note) return NextResponse.json({ error: "Note introuvable." }, { status: 404 });

  const canEdit = note.ownerId === userId || note.sharings.some((s) => s.userId === userId && s.permission === "E");
  if (!canEdit) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  const { title, content, folderIds, tags } = await request.json();

  // Create version before updating
  await prisma.version.create({
    data: {
      noteId: note.id,
      content: `Titre: ${note.title}\n---\n${note.content}`,
    },
  });

  const updated = await prisma.note.update({
    where: { id: noteId },
    data: { title: title ?? note.title, content: content ?? note.content },
  });

  // Update folders
  if (folderIds !== undefined) {
    await prisma.noteFolder.deleteMany({ where: { noteId } });
    if (folderIds.length > 0) {
      await prisma.noteFolder.createMany({
        data: folderIds.map((folderId: number) => ({ noteId, folderId })),
      });
    }
  }

  // Update tags
  if (tags !== undefined) {
    await prisma.noteTag.deleteMany({ where: { noteId } });
    for (const tagName of tags) {
      const trimmed = tagName.trim();
      if (!trimmed) continue;
      let tag = await prisma.tag.findFirst({ where: { name: trimmed } });
      if (!tag) {
        tag = await prisma.tag.create({ data: { name: trimmed } });
      }
      await prisma.noteTag.create({ data: { noteId, tagId: tag.id } });
    }
  }

  return NextResponse.json(updated);
}

// DELETE /api/notes/[id]
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return NextResponse.json({ error: "Note introuvable." }, { status: 404 });
  if (note.ownerId !== userId) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  await prisma.note.delete({ where: { id: noteId } });

  return NextResponse.json({ message: "Note supprimée." });
}
