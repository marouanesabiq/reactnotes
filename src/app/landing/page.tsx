import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Sparkles, ArrowRight, FileText, Users, Shield,
  Wand2, MessageSquare, History, CheckCircle, Zap,
} from "lucide-react";
import styles from "./landing.module.css";

export default async function LandingPage() {
  const session = await auth();
  if (session?.user) redirect("/");

  return (
    <div className={styles.page}>
      {/* Animated background */}
      <div className={styles.bg}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />
        <div className={styles.grid} />
      </div>

      {/* Navbar */}
      <nav className={styles.nav}>
        <div className={styles.navBrand}>
          <div className={styles.navLogo}>
            <Sparkles size={18} />
          </div>
          <span className={styles.navLogoText}>IntelliNotes</span>
        </div>
        <div className={styles.navLinks}>
          <Link href="/login" className={styles.navLink}>Connexion</Link>
          <Link href="/register" className={`btn btn-primary ${styles.navCta}`}>
            Commencer gratuitement
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>
          <Sparkles size={13} />
          <span>Application de Notes × Intelligence Artificielle</span>
        </div>
        <h1 className={styles.heroTitle}>
          Organisez, collaborez,<br />
          <span className={styles.heroGradient}>créez avec l&apos;IA</span>
        </h1>
        <p className={styles.heroText}>
          IntelliNotes est une plateforme collaborative de prise de notes boostée par l&apos;IA.
          Rédigez, partagez et améliorez vos idées avec vos équipes en temps réel.
        </p>
        <div className={styles.heroCtas}>
          <Link href="/register" className={`btn btn-primary btn-lg ${styles.heroBtn}`}>
            <Sparkles size={18} />
            Créer un compte gratuit
            <ArrowRight size={16} />
          </Link>
          <Link href="/login" className={`btn btn-secondary btn-lg`}>
            Se connecter
          </Link>
        </div>
        <div className={styles.heroStats}>
          <div className={styles.heroStat}>
            <span className={styles.heroStatVal}>4</span>
            <span className={styles.heroStatLabel}>Outils IA</span>
          </div>
          <div className={styles.heroDivider} />
          <div className={styles.heroStat}>
            <span className={styles.heroStatVal}>∞</span>
            <span className={styles.heroStatLabel}>Notes créées</span>
          </div>
          <div className={styles.heroDivider} />
          <div className={styles.heroStat}>
            <span className={styles.heroStatVal}>100%</span>
            <span className={styles.heroStatLabel}>Open Source</span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className={styles.features}>
        <div className={styles.sectionLabel}>Fonctionnalités</div>
        <h2 className={styles.sectionTitle}>Tout ce dont vous avez besoin</h2>
        <p className={styles.sectionText}>
          Un espace de travail complet pour vos notes, votre équipe et votre productivité.
        </p>

        <div className={styles.featGrid}>
          <div className={`${styles.featCard} ${styles.featCardLarge}`}>
            <div className={styles.featIcon} style={{ background: "rgba(139, 92, 246, 0.15)", color: "var(--accent-violet)" }}>
              <Sparkles size={24} />
            </div>
            <h3 className={styles.featTitle}>Assistant IA Intégré</h3>
            <p className={styles.featText}>
              Résumez, corrigez et reformulez vos textes en un clic. Un chatbot intelligent répond à toutes vos questions sur vos notes.
            </p>
            <div className={styles.featTags}>
              <span className="badge badge-violet">Résumé</span>
              <span className="badge badge-violet">Correction</span>
              <span className="badge badge-violet">Reformulation</span>
              <span className="badge badge-violet">Chatbot</span>
            </div>
          </div>

          <div className={styles.featCard}>
            <div className={styles.featIcon} style={{ background: "rgba(6, 182, 212, 0.15)", color: "var(--accent-cyan)" }}>
              <Users size={24} />
            </div>
            <h3 className={styles.featTitle}>Collaboration en temps réel</h3>
            <p className={styles.featText}>
              Partagez vos notes avec vos collaborateurs avec des permissions précises (lecture ou édition).
            </p>
          </div>

          <div className={styles.featCard}>
            <div className={styles.featIcon} style={{ background: "rgba(16, 185, 129, 0.15)", color: "var(--accent-green)" }}>
              <History size={24} />
            </div>
            <h3 className={styles.featTitle}>Historique des versions</h3>
            <p className={styles.featText}>
              Chaque modification est sauvegardée automatiquement. Revenez à n&apos;importe quelle version passée.
            </p>
          </div>

          <div className={styles.featCard}>
            <div className={styles.featIcon} style={{ background: "rgba(249, 115, 22, 0.15)", color: "var(--accent-orange)" }}>
              <FileText size={24} />
            </div>
            <h3 className={styles.featTitle}>Éditeur Riche TipTap</h3>
            <p className={styles.featText}>
              Mises en forme avancées, titres, listes, citations, surlignage et bien plus encore.
            </p>
          </div>

          <div className={styles.featCard}>
            <div className={styles.featIcon} style={{ background: "rgba(236, 72, 153, 0.15)", color: "var(--accent-pink)" }}>
              <MessageSquare size={24} />
            </div>
            <h3 className={styles.featTitle}>Commentaires</h3>
            <p className={styles.featText}>
              Discutez autour de vos notes avec vos collaborateurs grâce au système de commentaires intégré.
            </p>
          </div>

          <div className={styles.featCard}>
            <div className={styles.featIcon} style={{ background: "rgba(59, 130, 246, 0.15)", color: "var(--accent-blue)" }}>
              <Shield size={24} />
            </div>
            <h3 className={styles.featTitle}>Sécurité & Confidentialité</h3>
            <p className={styles.featText}>
              Authentification sécurisée, chiffrement des mots de passe et contrôle total de vos données.
            </p>
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section className={styles.aiSection}>
        <div className={styles.aiCard}>
          <div className={styles.aiCardBg} />
          <div className={styles.aiCardContent}>
            <div className={styles.aiCardBadge}>
              <Zap size={13} /> Propulsé par l&apos;IA
            </div>
            <h2 className={styles.aiCardTitle}>
              Votre assistant<br />
              d&apos;écriture personnel
            </h2>
            <p className={styles.aiCardText}>
              Le panneau IA intégré à l&apos;éditeur vous aide à améliorer vos textes en temps réel.
              Posez des questions, obtenez des résumés, corrigez vos fautes et reformulez vos idées.
            </p>
            <ul className={styles.aiFeatures}>
              {[
                "Résumé automatique en un clic",
                "Correction grammaticale et de style",
                "Reformulation formelle ou concise",
                "Chatbot contextuel sur vos notes",
                "Extraction automatique des tâches",
              ].map((f) => (
                <li key={f} className={styles.aiFeatureItem}>
                  <CheckCircle size={14} style={{ color: "var(--accent-green)", flexShrink: 0 }} />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/register" className={`btn btn-primary btn-lg ${styles.aiCta}`}>
              <Sparkles size={16} /> Essayer IntelliNotes
            </Link>
          </div>
          <div className={styles.aiCardPreview}>
            <div className={styles.mockPanel}>
              <div className={styles.mockHeader}>
                <div className={styles.mockDot} style={{ background: "var(--accent-violet)" }} />
                <span>Assistant IA</span>
              </div>
              <div className={styles.mockTab}>
                {["Résumé", "Correction", "Reformule", "Chat"].map((t, i) => (
                  <span key={t} className={i === 0 ? styles.mockTabActive : ""}>{t}</span>
                ))}
              </div>
              <div className={styles.mockContent}>
                <div className={styles.mockBtn}>
                  <Sparkles size={12} /> Résumer la note
                </div>
                <div className={styles.mockResult}>
                  <div className={styles.mockResultLabel}>Résumé généré</div>
                  <div className={styles.mockResultLine} />
                  <div className={styles.mockResultLine} style={{ width: "80%" }} />
                  <div className={styles.mockResultLine} style={{ width: "60%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.cta}>
        <h2 className={styles.ctaTitle}>Prêt à commencer ?</h2>
        <p className={styles.ctaText}>Créez votre compte gratuitement et commencez à collaborer dès maintenant.</p>
        <div className={styles.ctaBtns}>
          <Link href="/register" className={`btn btn-primary btn-lg`}>
            <Sparkles size={18} /> Créer un compte
          </Link>
          <Link href="/login" className={`btn btn-secondary btn-lg`}>
            J&apos;ai déjà un compte
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <Sparkles size={16} />
          <span>IntelliNotes</span>
        </div>
        <p className={styles.footerText}>
          Application de Notes Collaboration Intelligente — Projet PFA 2026
        </p>
        <div className={styles.footerTech}>
          <span>Next.js</span>
          <span>·</span>
          <span>Prisma</span>
          <span>·</span>
          <span>MySQL</span>
          <span>·</span>
          <span>NextAuth</span>
        </div>
      </footer>
    </div>
  );
}
