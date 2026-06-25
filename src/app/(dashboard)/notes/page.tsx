"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Clock, MessageSquare, Users, Trash2, FileText } from "lucide-react";
import styles from "./notes.module.css";

interface NoteTag { id: number; tag: { name: string } }
interface Note {
  id: number; title: string; content: string;
  dateCreation: string; dateModification: string;
  noteTags: NoteTag[];
  _count: { comments: number; sharings: number };
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/notes?q=${encodeURIComponent(search)}`);
    if (res.ok) setNotes(await res.json());
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchNotes, 300);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const deleteNote = async (id: number) => {
    if (!confirm("Supprimer cette note ?")) return;
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  function stripHtml(html: string) {
    return html.replace(/<[^>]*>/g, "").slice(0, 150);
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mes Notes</h1>
          <p className={styles.subtitle}>{notes.length} note{notes.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/notes/new" className="btn btn-primary">
          <Plus size={18} /> Nouvelle note
        </Link>
      </div>

      <div className={styles.searchBar}>
        <Search size={18} className={styles.searchIcon} />
        <input
          type="text"
          className={`input ${styles.searchInput}`}
          placeholder="Rechercher par titre, contenu ou tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className={`card ${styles.noteCard}`}>
              <div className="skeleton" style={{ height: 20, width: "70%", marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 14, width: "100%", marginBottom: 6 }} />
              <div className="skeleton" style={{ height: 14, width: "80%" }} />
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FileText size={28} /></div>
          <div className="empty-state-title">{search ? "Aucun résultat" : "Aucune note"}</div>
          <div className="empty-state-text">
            {search ? "Essayez un autre terme de recherche." : "Créez votre première note pour commencer."}
          </div>
          {!search && (
            <Link href="/notes/new" className="btn btn-primary">
              <Plus size={16} /> Créer une note
            </Link>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {notes.map((note, i) => (
            <div key={note.id} className={`card card-interactive ${styles.noteCard}`} style={{ animationDelay: `${i * 40}ms` }}>
              <Link href={`/notes/${note.id}`} className={styles.noteLink}>
                <h3 className={styles.noteTitle}>{note.title}</h3>
                <p className={styles.noteExcerpt}>{stripHtml(note.content) || "Aucun contenu"}</p>
              </Link>

              {note.noteTags.length > 0 && (
                <div className={styles.tags}>
                  {note.noteTags.map((nt) => (
                    <span key={nt.id} className="badge badge-violet">{nt.tag.name}</span>
                  ))}
                </div>
              )}

              <div className={styles.noteMeta}>
                <span className={styles.metaItem}>
                  <Clock size={12} />
                  {new Date(note.dateModification).toLocaleDateString("fr-FR")}
                </span>
                {note._count.comments > 0 && (
                  <span className={styles.metaItem}>
                    <MessageSquare size={12} /> {note._count.comments}
                  </span>
                )}
                {note._count.sharings > 0 && (
                  <span className={styles.metaItem}>
                    <Users size={12} /> {note._count.sharings}
                  </span>
                )}
                <button className={styles.deleteBtn} onClick={(e) => { e.preventDefault(); deleteNote(note.id); }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
