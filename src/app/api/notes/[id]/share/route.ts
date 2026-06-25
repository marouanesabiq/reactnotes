import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/notes/[id]/share
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({ where: { id: noteId } });
  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (note.ownerId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { targetUserId, permission } = await request.json();

  if (!targetUserId || !["V", "E"].includes(permission)) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  if (targetUserId === userId) {
    return NextResponse.json({ error: "Vous ne pouvez pas partager avec vous-même." }, { status: 400 });
  }

  // Check if already shared
  const existing = await prisma.sharing.findFirst({
    where: { noteId, userId: targetUserId },
  });

  if (existing) {
    return NextResponse.json({ error: "Déjà partagé avec cet utilisateur." }, { status: 409 });
  }

  const sharing = await prisma.sharing.create({
    data: { noteId, userId: targetUserId, permission },
  });

  // Create notification
  await prisma.notification.create({
    data: {
      userId: targetUserId,
      message: `La note "${note.title}" a été partagée avec vous`,
    },
  });

  return NextResponse.json(sharing, { status: 201 });
}

// DELETE /api/notes/[id]/share
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const { searchParams } = new URL(request.url);
  const sharingId = parseInt(searchParams.get("sharingId") || "0");

  const sharing = await prisma.sharing.findUnique({
    where: { id: sharingId },
    include: { note: true },
  });

  if (!sharing || sharing.noteId !== noteId) {
    return NextResponse.json({ error: "Partage introuvable." }, { status: 404 });
  }

  if (sharing.note.ownerId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.sharing.delete({ where: { id: sharingId } });

  return NextResponse.json({ message: "Partage supprimé." });
}

// PATCH /api/notes/[id]/share
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  try {
    const { sharingId, permission } = await request.json();

    if (!sharingId || !["V", "E"].includes(permission)) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const sharing = await prisma.sharing.findUnique({
      where: { id: sharingId },
      include: { note: true },
    });

    if (!sharing || sharing.noteId !== noteId) {
      return NextResponse.json({ error: "Partage introuvable." }, { status: 404 });
    }

    if (sharing.note.ownerId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.sharing.update({
      where: { id: sharingId },
      data: { permission },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Une erreur est survenue." }, { status: 500 });
  }
}

