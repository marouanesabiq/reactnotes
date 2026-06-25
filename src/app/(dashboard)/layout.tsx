import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Providers from "@/components/Providers";
import Sidebar from "@/components/Sidebar";
import styles from "./dashboard.module.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/landing");
  }

  return (
    <Providers>
      <div className={styles.layout}>
        <Sidebar />
        <main className={styles.main}>{children}</main>
      </div>
    </Providers>
  );
}
