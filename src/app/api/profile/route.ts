import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/profile
export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    bio: user.profile?.bio || "",
    photo: user.profile?.photo || "",
    dateJoined: user.dateJoined,
  });
}

// PUT /api/profile
export async function PUT(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user!.id as string);
  const { firstName, lastName, email, bio } = await request.json();

  await prisma.user.update({
    where: { id: userId },
    data: { firstName: firstName ?? "", lastName: lastName ?? "", email: email ?? "" },
  });

  await prisma.profile.upsert({
    where: { userId },
    update: { bio: bio ?? "" },
    create: { userId, bio: bio ?? "", photo: "" },
  });

  return NextResponse.json({ message: "Profil mis à jour." });
}
