"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, User, Lock, Eye, EyeOff, Sparkles } from "lucide-react";
import styles from "./auth.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Nom d'utilisateur ou mot de passe incorrect.");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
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
          <h1 className={styles.logoTitle}>IntelliNotes</h1>
          <p className={styles.logoSubtitle}>Connectez-vous à votre espace</p>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="form-group">
            <label className="label" htmlFor="login-username">
              <User size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
              Nom d&apos;utilisateur
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="login-username"
                type="text"
                className="input"
                placeholder="Votre nom d'utilisateur"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="login-password">
              <Lock size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
              Mot de passe
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className="input"
                placeholder="Votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <button type="submit" className={`btn btn-primary btn-lg ${styles.submitBtn}`} disabled={loading}>
            {loading ? <span className="spinner" /> : <LogIn size={18} />}
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <div className={styles.footerLink}>
          Pas encore de compte ?{" "}
          <Link href="/register" className={styles.link}>
            Créer un compte
          </Link>
        </div>
      </div>
    </div>
  );
}
