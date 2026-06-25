import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/notes - List notes with search
export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  const where = {
    ownerId: userId,
    ...(q && {
      OR: [
        { title: { contains: q } },
        { content: { contains: q } },
        { noteTags: { some: { tag: { name: { contains: q } } } } },
      ],
    }),
  };

  const notes = await prisma.note.findMany({
    where,
    orderBy: { dateModification: "desc" },
    include: {
      noteTags: { include: { tag: true } },
      folders: { include: { folder: true } },
      _count: { select: { comments: true, sharings: true } },
    },
  });

  return NextResponse.json(notes);
}

// POST /api/notes - Create note
export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);
  const { title, content, folderIds, tags } = await request.json();

  if (!title) {
    return NextResponse.json({ error: "Le titre est requis." }, { status: 400 });
  }

  const note = await prisma.note.create({
    data: {
      title,
      content: content || "",
      ownerId: userId,
    },
  });

  // Add folders
  if (folderIds && folderIds.length > 0) {
    await prisma.noteFolder.createMany({
      data: folderIds.map((folderId: number) => ({
        noteId: note.id,
        folderId,
      })),
    });
  }

  // Add tags
  if (tags && tags.length > 0) {
    for (const tagName of tags) {
      const trimmed = tagName.trim();
      if (!trimmed) continue;
      let tag = await prisma.tag.findFirst({ where: { name: trimmed } });
      if (!tag) {
        tag = await prisma.tag.create({ data: { name: trimmed } });
      }
      await prisma.noteTag.create({ data: { noteId: note.id, tagId: tag.id } });
    }
  }

  return NextResponse.json(note, { status: 201 });
}
