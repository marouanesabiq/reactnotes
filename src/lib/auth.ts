import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare, hash } from "bcryptjs";
import crypto from "crypto";

// Django uses PBKDF2 with SHA256 by default
function verifyDjangoPassword(password: string, encoded: string): boolean {
  const parts = encoded.split("$");
  if (parts.length !== 4) return false;

  const [algorithm, iterations, salt, storedHash] = parts;

  if (algorithm === "pbkdf2_sha256") {
    const derivedKey = crypto.pbkdf2Sync(
      password,
      salt,
      parseInt(iterations),
      32,
      "sha256"
    );
    const derivedHash = derivedKey.toString("base64");
    return derivedHash === storedHash;
  }

  return false;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { username: credentials.username as string },
          include: { profile: true },
        });

        if (!user || !user.isActive) return null;

        const password = credentials.password as string;
        let isValid = false;

        // Try Django PBKDF2 first
        if (user.password.startsWith("pbkdf2_sha256$")) {
          isValid = verifyDjangoPassword(password, user.password);
        }
        // Then try bcrypt (for new users registered via Next.js)
        else if (user.password.startsWith("$2")) {
          isValid = await compare(password, user.password);
        }

        if (!isValid) return null;

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() },
        });

        return {
          id: String(user.id),
          name: user.username,
          email: user.email,
          image: user.profile?.photo || null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const dbUser = await prisma.user.findUnique({
          where: { id: parseInt(user.id as string) },
        });
        token.isSuperuser = dbUser?.isSuperuser || false;
        token.username = dbUser?.username || "";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        ((session.user as unknown) as Record<string, unknown>).isSuperuser = token.isSuperuser;
        ((session.user as unknown) as Record<string, unknown>).username = token.username;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
});

// Helper to hash password for new users (bcrypt)
export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}
