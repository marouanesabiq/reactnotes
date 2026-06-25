import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const noteId = parseInt(id);
  const userId = parseInt(session.user!.id as string);

  const note = await prisma.note.findUnique({ where: { id: noteId }, include: { sharings: true } });
  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const hasAccess = note.ownerId === userId || note.sharings.some((s) => s.userId === userId);
  if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const content = `Titre : ${note.title}\n\nContenu :\n${note.content.replace(/<[^>]*>/g, "")}`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${note.title}.txt"`,
    },
  });
}
