import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IntelliNotes",
  description: "Application de notes collaboratives moderne et intelligente boostée par l'IA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
