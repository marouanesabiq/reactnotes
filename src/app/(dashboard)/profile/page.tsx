"use client";

import { useState, useEffect, useCallback } from "react";
import { User, Mail, Save, Calendar } from "lucide-react";

interface ProfileData {
  username: string; email: string; firstName: string; lastName: string;
  bio: string; photo: string; dateJoined: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", bio: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchProfile = useCallback(async () => {
    const res = await fetch("/api/profile");
    if (res.ok) {
      const data = await res.json();
      setProfile(data);
      setForm({ firstName: data.firstName, lastName: data.lastName, email: data.email, bio: data.bio });
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 3000); }
    setSaving(false);
  };

  if (!profile) return <div className="loading-page"><span className="spinner" style={{ width: 32, height: 32 }} /></div>;

  return (
    <div style={{ maxWidth: 650, animation: "slideUp var(--transition-base) ease" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 24 }}>Mon profil</h1>

      {/* Avatar + Info */}
      <div className="card" style={{ padding: 24, marginBottom: 16, display: "flex", alignItems: "center", gap: 20 }}>
        <div className="avatar avatar-xl avatar-gradient">{profile.username[0].toUpperCase()}</div>
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 600 }}>{profile.username}</h2>
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 4 }}>
            <Calendar size={13} /> Membre depuis le {new Date(profile.dateJoined).toLocaleDateString("fr-FR")}
          </p>
        </div>
      </div>

      {/* Edit form */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div className="form-group">
            <label className="label" htmlFor="prof-first">
              <User size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} /> Prénom
            </label>
            <input id="prof-first" className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Prénom" />
          </div>
          <div className="form-group">
            <label className="label" htmlFor="prof-last">Nom</label>
            <input id="prof-last" className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Nom" />
          </div>
        </div>

        <div className="form-group">
          <label className="label" htmlFor="prof-email">
            <Mail size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} /> Email
          </label>
          <input id="prof-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@exemple.com" />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="prof-bio">Bio</label>
          <textarea id="prof-bio" className="input textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Décrivez-vous en quelques mots..." rows={3} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : <Save size={18} />}
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
          {saved && <span style={{ fontSize: "0.8125rem", color: "var(--accent-green)" }}>✓ Profil mis à jour</span>}
        </div>
      </div>
    </div>
  );
}
