import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  FileText, FolderOpen, Users, Plus, Clock, ArrowRight,
  TrendingUp, Sparkles, MessageSquare, Share2, Bell,
} from "lucide-react";
import styles from "./home.module.css";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/landing");
  const userId = parseInt(session.user.id as string);

  const [
    totalNotes, totalFolders, sharedCount, recentNotes, sharedNotes,
    recentComments, recentNotifications,
  ] = await Promise.all([
    prisma.note.count({ where: { ownerId: userId } }),
    prisma.folder.count({ where: { ownerId: userId } }),
    prisma.sharing.count({ where: { userId } }),
    prisma.note.findMany({
      where: { ownerId: userId },
      orderBy: { dateModification: "desc" },
      take: 6,
      include: {
        noteTags: { include: { tag: true } },
        sharings: { include: { user: { select: { username: true } } } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.note.findMany({
      where: { sharings: { some: { userId } } },
      orderBy: { dateModification: "desc" },
      take: 4,
      include: { owner: { select: { username: true } } },
    }),
    prisma.comment.findMany({
      where: { note: { sharings: { some: { userId } } } },
      orderBy: { dateCommentaire: "desc" },
      take: 5,
      include: {
        author: { select: { username: true } },
        note: { select: { id: true, title: true } },
      },
    }),
    prisma.notification.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 3,
    }),
  ]);

  const username = (session!.user as Record<string, unknown>).username as string;

  function stripHtml(html: string) {
    return html.replace(/<[^>]*>/g, "").slice(0, 100);
  }

  function timeAgo(date: Date | string) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "À l'instant";
    if (mins < 60) return `Il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    const days = Math.floor(hours / 24);
    return `Il y a ${days}j`;
  }

  return (
    <div className={styles.page}>
      {/* Welcome */}
      <div className={styles.welcome}>
        <div>
          <h1 className={styles.welcomeTitle}>
            Tableau de bord <span className={styles.highlight}>IntelliNotes</span>
          </h1>
          <p className={styles.welcomeText}>
            Bienvenue, <strong>{username}</strong>. Voici un aperçu de votre espace de travail intelligent.
          </p>
        </div>
        <Link href="/notes/new" className="btn btn-primary">
          <Plus size={18} />
          Nouvelle note
        </Link>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <div className={`card stat-card ${styles.statItem}`}>
          <div className={styles.statTop}>
            <div className="stat-icon" style={{ background: "rgba(139, 92, 246, 0.15)", color: "var(--accent-violet)" }}>
              <FileText size={22} />
            </div>
            <span className={styles.statTrend}>
              <TrendingUp size={12} /> +{Math.max(0, totalNotes - 1)} ce mois
            </span>
          </div>
          <div className="stat-value">{totalNotes}</div>
          <div className="stat-label">Notes créées</div>
        </div>

        <div className={`card stat-card ${styles.statItem}`}>
          <div className={styles.statTop}>
            <div className="stat-icon" style={{ background: "rgba(6, 182, 212, 0.15)", color: "var(--accent-cyan)" }}>
              <Share2 size={22} />
            </div>
            <span className={styles.statTrendCyan}>
              <Users size={12} /> Collaboration
            </span>
          </div>
          <div className="stat-value">{sharedCount}</div>
          <div className="stat-label">Notes partagées</div>
        </div>

        <div className={`card stat-card ${styles.statItem}`}>
          <div className={styles.statTop}>
            <div className="stat-icon" style={{ background: "rgba(16, 185, 129, 0.15)", color: "var(--accent-green)" }}>
              <FolderOpen size={22} />
            </div>
            <span className={styles.statTrendGreen}>
              <FolderOpen size={12} /> Organisés
            </span>
          </div>
          <div className="stat-value">{totalFolders}</div>
          <div className="stat-label">Dossiers</div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className={styles.twoCol}>
        {/* Left: Notes */}
        <div className={styles.mainContent}>
          {/* Recent Notes */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Notes récentes</h2>
              <Link href="/notes" className={styles.sectionLink}>
                Voir tout <ArrowRight size={14} />
              </Link>
            </div>
            {recentNotes.length === 0 ? (
              <div className="card" style={{ padding: 32, textAlign: "center" }}>
                <p style={{ color: "var(--text-muted)", marginBottom: 12 }}>Aucune note pour le moment.</p>
                <Link href="/notes/new" className="btn btn-primary btn-sm">
                  <Plus size={16} /> Créer une note
                </Link>
              </div>
            ) : (
              <div className={styles.noteGrid}>
                {recentNotes.map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className={`card card-interactive ${styles.noteCard}`}
                  >
                    <div className={styles.noteCardHeader}>
                      <h3 className={styles.noteCardTitle}>{note.title}</h3>
                      {note.sharings.length > 0 && (
                        <div className={styles.collaborators}>
                          {note.sharings.slice(0, 3).map((s, i) => (
                            <div
                              key={i}
                              className={styles.collabAvatar}
                              title={s.user.username}
                              style={{ zIndex: 3 - i }}
                            >
                              {s.user.username[0].toUpperCase()}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <p className={styles.noteExcerpt}>{stripHtml(note.content) || "Aucun contenu"}</p>
                    <div className={styles.noteCardFooter}>
                      <div className={styles.noteTags}>
                        {note.noteTags.slice(0, 2).map((nt) => (
                          <span key={nt.id} className="badge badge-violet">{nt.tag.name}</span>
                        ))}
                      </div>
                      <div className={styles.noteMeta}>
                        {note._count.comments > 0 && (
                          <span className={styles.commentCount}>
                            <MessageSquare size={11} /> {note._count.comments}
                          </span>
                        )}
                        <span className={styles.noteDate}>
                          <Clock size={11} />
                          {timeAgo(note.dateModification)}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Shared with me */}
          {sharedNotes.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Partagées avec moi</h2>
              </div>
              <div className={styles.sharedList}>
                {sharedNotes.map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className={`card card-interactive ${styles.sharedCard}`}
                  >
                    <div className={styles.sharedAvatar}>
                      {note.owner.username[0].toUpperCase()}
                    </div>
                    <div className={styles.sharedInfo}>
                      <h3 className={styles.sharedTitle}>{note.title}</h3>
                      <span className={styles.sharedBy}>par {note.owner.username}</span>
                    </div>
                    <ArrowRight size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Collaboration Activity */}
        <div className={styles.sidePanel}>
          {/* AI Assistant banner */}
          <div className={styles.aiBanner}>
            <div className={styles.aiBannerIcon}>
              <Sparkles size={18} />
            </div>
            <div className={styles.aiBannerText}>
              <span className={styles.aiBannerTitle}>Intelli Assistant</span>
              <span className={styles.aiBannerSub}>Ouvrez une note pour utiliser l&apos;IA</span>
            </div>
            <Link href="/notes" className={styles.aiBannerBtn}>
              Ouvrir
            </Link>
          </div>

          {/* Collaboration activity */}
          <div className={styles.activitySection}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Activités de collaboration</h2>
            </div>

            {recentComments.length === 0 && recentNotifications.length === 0 ? (
              <div className={styles.emptyActivity}>
                <MessageSquare size={32} style={{ color: "var(--text-muted)", marginBottom: 8 }} />
                <p>Aucune activité récente</p>
                <p style={{ fontSize: "0.75rem" }}>Partagez des notes pour collaborer</p>
              </div>
            ) : (
              <div className={styles.activityList}>
                {recentComments.map((c) => (
                  <Link
                    key={c.id}
                    href={`/notes/${c.note.id}`}
                    className={styles.activityItem}
                  >
                    <div className={styles.activityAvatar}>
                      {c.author.username[0].toUpperCase()}
                    </div>
                    <div className={styles.activityBody}>
                      <p className={styles.activityText}>
                        <strong>{c.author.username}</strong> a commenté
                      </p>
                      <p className={styles.activityNote}>&quot;{c.content.slice(0, 50)}...&quot;</p>
                      <span className={styles.activityMeta}>
                        {c.note.title} · {timeAgo(c.dateCommentaire)}
                      </span>
                    </div>
                    <div className={styles.activityDot} />
                  </Link>
                ))}

                {recentNotifications.map((n) => (
                  <div key={n.id} className={styles.activityItem}>
                    <div className={styles.activityAvatarAI}>
                      <Bell size={12} />
                    </div>
                    <div className={styles.activityBody}>
                      <p className={styles.activityText}>{n.message}</p>
                      <span className={styles.activityMeta}>{timeAgo(n.date)}</span>
                    </div>
                    {!n.read && <div className={styles.activityDot} />}
                  </div>
                ))}
              </div>
            )}

            <Link href="/notes" className={styles.viewAllBtn}>
              Voir toutes les activités <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
