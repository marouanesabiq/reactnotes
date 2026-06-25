"use client";

import { useState, useEffect, useCallback, useRef, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import NoteEditor from "@/components/NoteEditor";
import AIPanel from "@/components/AIPanel";
import {
  ArrowLeft, Save, Tag, FolderOpen, Check, Sparkles,
  Share2, History, X, ChevronDown,
} from "lucide-react";
import styles from "./edit.module.css";

export default function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [folderIds, setFolderIds] = useState<number[]>([]);
  const [folders, setFolders] = useState<{ id: number; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [showAI, setShowAI] = useState(true);
  const [showMeta, setShowMeta] = useState(false);
  const [lastEditor, setLastEditor] = useState("");
  const [lastEditTime, setLastEditTime] = useState("");
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);

  const fetchNote = useCallback(async () => {
    const [noteRes, foldersRes] = await Promise.all([
      fetch(`/api/notes/${id}`),
      fetch("/api/folders"),
    ]);
    if (noteRes.ok) {
      const note = await noteRes.json();
      setTitle(note.title);
      setContent(note.content);
      setTags(note.noteTags.map((nt: { tag: { name: string } }) => nt.tag.name).join(", "));
      setFolderIds(note.folders.map((nf: { folder: { id: number } }) => nf.folder.id));
      setLastEditor(note.owner?.username || "Vous");
      setLastEditTime(new Date(note.dateModification).toLocaleString("fr-FR", {
        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
      }));
    }
    if (foldersRes.ok) setFolders(await foldersRes.json());
    setLoaded(true);
  }, [id]);

  useEffect(() => { fetchNote(); }, [fetchNote]);

  const triggerAutosave = useCallback((newTitle: string, newContent: string) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      await fetch(`/api/notes/${id}/autosave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      setAutoSaved(true);
      setLastEditTime(new Date().toLocaleString("fr-FR", {
        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
      }));
      setTimeout(() => setAutoSaved(false), 2500);
    }, 3000);
  }, [id]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    triggerAutosave(val, content);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutosave(title, val);
  };

  const handleSave = async () => {
    if (!title.trim()) return alert("Le titre est requis.");
    setSaving(true);
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);

    const res = await fetch(`/api/notes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title, content, folderIds,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      }),
    });

    if (res.ok) {
      router.push(`/notes/${id}`);
    } else {
      setSaving(false);
      alert("Erreur lors de la sauvegarde.");
    }
  };

  if (!loaded) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.loadingSpinner} />
        <p>Chargement de la note...</p>
      </div>
    );
  }

  return (
    <div className={styles.workspace}>
      {/* Top Bar */}
      <div className={styles.topBar}>
        <div className={styles.topLeft}>
          <Link href={`/notes/${id}`} className={styles.backBtn} title="Retour">
            <ArrowLeft size={16} />
          </Link>
          <div className={styles.noteInfo}>
            <h1 className={styles.noteTitle}>{title || "Note sans titre"}</h1>
            <span className={styles.lastEdit}>
              {autoSaved ? (
                <span className={styles.savedBadge}>
                  <Check size={11} /> Sauvegardé
                </span>
              ) : (
                <>Modifié par {lastEditor} · {lastEditTime}</>
              )}
            </span>
          </div>
        </div>

        <div className={styles.topRight}>
          <button
            className={`${styles.aiToggleBtn} ${showAI ? styles.aiToggleActive : ""}`}
            onClick={() => setShowAI(!showAI)}
            title={showAI ? "Masquer l'IA" : "Afficher l'IA"}
          >
            <Sparkles size={15} />
            <span>IA</span>
          </button>
          <Link href={`/notes/${id}/share`} className={styles.shareBtn}>
            <Share2 size={15} />
            <span>Partager</span>
          </Link>
          <Link href={`/notes/${id}/versions`} className={styles.historyBtn}>
            <History size={15} />
          </Link>
          <button
            className={`${styles.saveBtn} ${saving ? styles.saveBtnLoading : ""}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <span className={styles.savingDot} /> : <Save size={15} />}
            <span>{saving ? "Enregistrement..." : "Enregistrer"}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.main}>
        {/* Editor Column */}
        <div className={styles.editorColumn}>
          {/* Title input */}
          <div className={styles.titleSection}>
            <input
              id="edit-title"
              className={styles.titleInput}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Titre de la note..."
            />
          </div>

          {/* Rich editor */}
          <div className={styles.editorWrapper}>
            <NoteEditor content={content} onChange={handleContentChange} />
          </div>

          {/* Metadata toggle */}
          <div className={styles.metaSection}>
            <button
              className={styles.metaToggle}
              onClick={() => setShowMeta(!showMeta)}
            >
              <ChevronDown
                size={14}
                style={{ transform: showMeta ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
              />
              <span>Tags & Dossiers</span>
            </button>

            {showMeta && (
              <div className={styles.metaGrid}>
                <div className={styles.metaField}>
                  <label className={styles.metaLabel} htmlFor="edit-tags">
                    <Tag size={13} /> Tags
                  </label>
                  <input
                    id="edit-tags"
                    className={styles.metaInput}
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="tag1, tag2, tag3..."
                  />
                </div>
                <div className={styles.metaField}>
                  <label className={styles.metaLabel} htmlFor="edit-folders">
                    <FolderOpen size={13} /> Dossiers
                  </label>
                  <select
                    id="edit-folders"
                    className={styles.metaSelect}
                    multiple
                    value={folderIds.map(String)}
                    onChange={(e) =>
                      setFolderIds(Array.from(e.target.selectedOptions, (o) => parseInt(o.value)))
                    }
                  >
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Panel Column */}
        {showAI && (
          <div className={styles.aiColumn}>
            <AIPanel
              noteContent={content}
              noteTitle={title}
              onClose={() => setShowAI(false)}
              isVisible={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}
