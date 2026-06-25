"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Edit3, Trash2, Share2, Clock, Download,
  MessageSquare, Send, History, User,
} from "lucide-react";
import styles from "./detail.module.css";

interface Comment {
  id: number; content: string; dateCommentaire: string;
  author: { id: number; username: string };
}

interface NoteData {
  id: number; title: string; content: string;
  dateCreation: string; dateModification: string;
  canEdit: boolean;
  owner: { id: number; username: string };
  comments: Comment[];
  noteTags: { id: number; tag: { name: string } }[];
  folders: { id: number; folder: { id: number; name: string } }[];
  sharings: { id: number; permission: string; user: { id: number; username: string } }[];
  _count: { versions: number };
}

export default function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [note, setNote] = useState<NoteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchNote = useCallback(async () => {
    const res = await fetch(`/api/notes/${id}`);
    if (res.ok) {
      setNote(await res.json());
    } else if (res.status === 403) {
      router.push("/notes");
    }
    setLoading(false);
  }, [id, router]);

  useEffect(() => { fetchNote(); }, [fetchNote]);

  const handleDelete = async () => {
    if (!confirm("Supprimer cette note ?")) return;
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    router.push("/notes");
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    const res = await fetch(`/api/notes/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: comment }),
    });
    if (res.ok) {
      const newComment = await res.json();
      setNote((prev) => prev ? { ...prev, comments: [newComment, ...prev.comments] } : prev);
      setComment("");
    }
    setSubmitting(false);
  };

  const handleExport = () => {
    window.open(`/api/notes/${id}/export`, "_blank");
  };

  if (loading) {
    return (
      <div className="loading-page"><span className="spinner" style={{ width: 32, height: 32 }} /></div>
    );
  }

  if (!note) return <div className="empty-state"><div className="empty-state-title">Note introuvable</div></div>;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <Link href="/notes" className="btn-icon" style={{ border: "1px solid var(--border-color)" }}>
          <ArrowLeft size={18} />
        </Link>
        <div className={styles.headerActions}>
          {note.canEdit && (
            <Link href={`/notes/${note.id}/edit`} className="btn btn-secondary btn-sm">
              <Edit3 size={14} /> Modifier
            </Link>
          )}
          <Link href={`/notes/${note.id}/share`} className="btn btn-secondary btn-sm">
            <Share2 size={14} /> Partager
          </Link>
          <Link href={`/notes/${note.id}/versions`} className="btn btn-secondary btn-sm">
            <History size={14} /> Versions ({note._count.versions})
          </Link>
          <button className="btn btn-secondary btn-sm" onClick={handleExport}>
            <Download size={14} /> Exporter
          </button>
          {note.canEdit && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
              <Trash2 size={14} /> Supprimer
            </button>
          )}
        </div>
      </div>

      {/* Note Content */}
      <div className={`card ${styles.noteContent}`}>
        <h1 className={styles.noteTitle}>{note.title}</h1>

        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <User size={13} /> {note.owner.username}
          </span>
          <span className={styles.metaItem}>
            <Clock size={13} /> Créée le {new Date(note.dateCreation).toLocaleDateString("fr-FR")}
          </span>
          <span className={styles.metaItem}>
            <Edit3 size={13} /> Modifiée le {new Date(note.dateModification).toLocaleDateString("fr-FR")}
          </span>
        </div>

        {(note.noteTags.length > 0 || note.folders.length > 0) && (
          <div className={styles.badges}>
            {note.noteTags.map((nt) => (
              <span key={nt.id} className="badge badge-violet">{nt.tag.name}</span>
            ))}
            {note.folders.map((nf) => (
              <span key={nf.id} className="badge badge-cyan">{nf.folder.name}</span>
            ))}
          </div>
        )}

        <div className={styles.body} dangerouslySetInnerHTML={{ __html: note.content }} />
      </div>

      {/* Shared with */}
      {note.sharings.length > 0 && (
        <div className={`card ${styles.sharingSection}`}>
          <h3 className={styles.sectionTitle}>
            <Share2 size={16} /> Partagée avec
          </h3>
          <div className={styles.sharingList}>
            {note.sharings.map((s) => (
              <div key={s.id} className={styles.sharingItem}>
                <div className="avatar avatar-sm avatar-gradient">{s.user.username[0].toUpperCase()}</div>
                <span>{s.user.username}</span>
                <span className={`badge ${s.permission === "E" ? "badge-green" : "badge-orange"}`}>
                  {s.permission === "E" ? "Édition" : "Lecture"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      <div className={`card ${styles.commentsSection}`}>
        <h3 className={styles.sectionTitle}>
          <MessageSquare size={16} /> Commentaires ({note.comments.length})
        </h3>

        <form onSubmit={handleComment} className={styles.commentForm}>
          <input
            className="input"
            placeholder="Ajouter un commentaire..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !comment.trim()}>
            <Send size={14} />
          </button>
        </form>

        {note.comments.length === 0 ? (
          <p className={styles.emptyComments}>Aucun commentaire pour le moment.</p>
        ) : (
          <div className={styles.commentList}>
            {note.comments.map((c) => (
              <div key={c.id} className={styles.commentItem}>
                <div className="avatar avatar-sm avatar-gradient">{c.author.username[0].toUpperCase()}</div>
                <div className={styles.commentBody}>
                  <div className={styles.commentHeader}>
                    <span className={styles.commentAuthor}>{c.author.username}</span>
                    <span className={styles.commentDate}>
                      {new Date(c.dateCommentaire).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <p className={styles.commentText}>{c.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
