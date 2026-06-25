"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Shield, FileText, Users, Clock, TrendingUp } from "lucide-react";

interface Stats {
  totalNotes: number;
  totalUsers: number;
  recentNotes: { id: number; title: string; dateCreation: string; owner: { username: string } }[];
  activeUsers: { username: string; _count: { notes: number } }[];
  recentActivities: { id: number; message: string; date: string; user: { username: string } }[];
}

export default function AdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const isSuperuser = (session?.user as Record<string, unknown>)?.isSuperuser;

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats");
    if (res.ok) setStats(await res.json());
    else if (res.status === 403) router.push("/");
    setLoading(false);
  }, [router]);

  useEffect(() => {
    if (session && !isSuperuser) { router.push("/"); return; }
    fetchStats();
  }, [session, isSuperuser, router, fetchStats]);

  if (loading) return <div className="loading-page"><span className="spinner" style={{ width: 32, height: 32 }} /></div>;
  if (!stats) return null;

  return (
    <div style={{ maxWidth: 1100, animation: "slideUp var(--transition-base) ease" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 10 }}>
          <Shield size={24} /> Administration
        </h1>
        <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)" }}>Vue d&apos;ensemble de la plateforme</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
        <div className="card stat-card">
          <div className="stat-icon" style={{ background: "rgba(139,92,246,0.15)", color: "var(--accent-violet)" }}><FileText size={22} /></div>
          <div className="stat-value">{stats.totalNotes}</div>
          <div className="stat-label">Total notes</div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon" style={{ background: "rgba(6,182,212,0.15)", color: "var(--accent-cyan)" }}><Users size={22} /></div>
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Utilisateurs</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Recent Notes */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={16} /> Notes récentes
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {stats.recentNotes.map((n) => (
              <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: "var(--radius-sm)", background: "var(--bg-glass)", fontSize: "0.875rem" }}>
                <span style={{ fontWeight: 500 }}>{n.title}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{n.owner.username}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Users */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <TrendingUp size={16} /> Utilisateurs actifs
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {stats.activeUsers.map((u, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: "var(--radius-sm)", background: "var(--bg-glass)", fontSize: "0.875rem" }}>
                <div className="avatar avatar-sm avatar-gradient">{u.username[0].toUpperCase()}</div>
                <span style={{ flex: 1, fontWeight: 500 }}>{u.username}</span>
                <span className="badge badge-violet">{u._count.notes} notes</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card" style={{ padding: 20, marginTop: 20 }}>
        <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 14 }}>Activités récentes</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {stats.recentActivities.map((a) => (
            <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 10px", fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
              <div className="avatar avatar-sm avatar-gradient">{a.user.username[0].toUpperCase()}</div>
              <span style={{ flex: 1 }}><strong>{a.user.username}</strong> — {a.message}</span>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{new Date(a.date).toLocaleDateString("fr-FR")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
