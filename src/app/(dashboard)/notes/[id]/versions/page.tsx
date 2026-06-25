"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { ArrowLeft, History, Clock } from "lucide-react";

interface Version { id: number; content: string; dateVersion: string }

export default function VersionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  const fetchVersions = useCallback(async () => {
    const res = await fetch(`/api/notes/${id}/versions`);
    if (res.ok) setVersions(await res.json());
    setLoading(false);
  }, [id]);

  useEffect(() => { fetchVersions(); }, [fetchVersions]);

  if (loading) return <div className="loading-page"><span className="spinner" style={{ width: 32, height: 32 }} /></div>;

  return (
    <div style={{ maxWidth: 800, animation: "slideUp var(--transition-base) ease" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <Link href={`/notes/${id}`} className="btn-icon" style={{ border: "1px solid var(--border-color)" }}>
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 style={{ fontSize: "1.375rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <History size={22} /> Historique des versions
          </h1>
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>{versions.length} version{versions.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {versions.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: "center" }}>
          <p style={{ color: "var(--text-muted)" }}>Aucune version enregistrée.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {versions.map((v, i) => (
            <div key={v.id} className="card" style={{ padding: "16px 20px", cursor: "pointer", animation: `slideUp var(--transition-base) ease`, animationDelay: `${i * 40}ms` }}
              onClick={() => setExpanded(expanded === v.id ? null : v.id)}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 600, fontSize: "0.9375rem" }}>Version #{versions.length - i}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.8125rem", color: "var(--text-muted)" }}>
                  <Clock size={13} /> {new Date(v.dateVersion).toLocaleString("fr-FR")}
                </span>
              </div>
              {expanded === v.id && (
                <div style={{ marginTop: 12, padding: 14, background: "var(--bg-glass)", borderRadius: "var(--radius-sm)", fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text-secondary)", whiteSpace: "pre-wrap", animation: "fadeIn var(--transition-fast) ease" }}>
                  {v.content}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
