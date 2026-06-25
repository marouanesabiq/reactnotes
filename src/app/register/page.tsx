"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, User, Mail, Lock, Eye, EyeOff, Sparkles } from "lucide-react";
import styles from "../login/auth.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password1: "", password2: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password1 !== form.password2) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (form.password1.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password1,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Erreur lors de l'inscription.");
        setLoading(false);
        return;
      }

      router.push("/login");
    } catch {
      setError("Erreur de connexion au serveur.");
      setLoading(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.bgOrbs}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />
      </div>

      <div className={styles.authCard}>
        <div className={styles.logoSection}>
          <div className={styles.logoIcon}>
            <Sparkles size={28} />
          </div>
          <h1 className={styles.logoTitle}>Créer un compte</h1>
          <p className={styles.logoSubtitle}>Rejoignez IntelliNotes</p>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="form-group">
            <label className="label" htmlFor="reg-username">
              <User size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
              Nom d&apos;utilisateur
            </label>
            <input
              id="reg-username"
              name="username"
              type="text"
              className="input"
              placeholder="Choisissez un nom d'utilisateur"
              value={form.username}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="label" htmlFor="reg-email">
              <Mail size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
              Email
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="input"
              placeholder="votre@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="label" htmlFor="reg-password1">
              <Lock size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
              Mot de passe
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="reg-password1"
                name="password1"
                type={showPassword ? "text" : "password"}
                className="input"
                placeholder="Au moins 8 caractères"
                value={form.password1}
                onChange={handleChange}
                required
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="reg-password2">
              <Lock size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
              Confirmer le mot de passe
            </label>
            <input
              id="reg-password2"
              name="password2"
              type="password"
              className="input"
              placeholder="Retapez le mot de passe"
              value={form.password2}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className={`btn btn-primary btn-lg ${styles.submitBtn}`} disabled={loading}>
            {loading ? <span className="spinner" /> : <UserPlus size={18} />}
            {loading ? "Création..." : "Créer un compte"}
          </button>
        </form>

        <div className={styles.footerLink}>
          Déjà un compte ?{" "}
          <Link href="/login" className={styles.link}>
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
