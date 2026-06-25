"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NoteEditor from "@/components/NoteEditor";
import AIPanel from "@/components/AIPanel";
import { ArrowLeft, Save, Tag, FolderOpen, Sparkles, ChevronDown } from "lucide-react";
import Link from "next/link";
import styles from "./new.module.css";

export default function NewNotePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [folderIds, setFolderIds] = useState<number[]>([]);
  const [folders, setFolders] = useState<{ id: number; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [showAI, setShowAI] = useState(true);
  const [showMeta, setShowMeta] = useState(false);

  useEffect(() => {
    fetch("/api/folders").then((r) => r.json()).then(setFolders).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!title.trim()) return alert("Le titre est requis.");
    setSaving(true);

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        content,
        folderIds,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      }),
    });

    if (res.ok) {
      const note = await res.json();
      router.push(`/notes/${note.id}`);
    } else {
      setSaving(false);
      alert("Erreur lors de la création.");
    }
  };

  return (
    <div className={styles.workspace}>
      {/* Top Bar */}
      <div className={styles.topBar}>
        <div className={styles.topLeft}>
          <Link href="/notes" className={styles.backBtn} title="Retour">
            <ArrowLeft size={16} />
          </Link>
          <div className={styles.noteInfo}>
            <span className={styles.noteTitle}>{title || "Nouvelle note"}</span>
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
          <button
            className={styles.saveBtn}
            onClick={handleSubmit}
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
              id="new-title"
              className={styles.titleInput}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de la note..."
              autoFocus
            />
          </div>

          {/* Rich editor */}
          <div className={styles.editorWrapper}>
            <NoteEditor content={content} onChange={setContent} placeholder="Commencez à écrire votre note..." />
          </div>

          {/* Metadata Section */}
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
                  <label className={styles.metaLabel} htmlFor="new-tags">
                    <Tag size={13} /> Tags
                  </label>
                  <input
                    id="new-tags"
                    className={styles.metaInput}
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="tag1, tag2, tag3..."
                  />
                </div>

                <div className={styles.metaField}>
                  <label className={styles.metaLabel} htmlFor="new-folders">
                    <FolderOpen size={13} /> Dossiers
                  </label>
                  <select
                    id="new-folders"
                    className={styles.metaSelect}
                    multiple
                    value={folderIds.map(String)}
                    onChange={(e) => setFolderIds(Array.from(e.target.selectedOptions, (o) => parseInt(o.value)))}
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

        {/* AI Column */}
        {showAI && (
          <div className={styles.aiColumn}>
            <AIPanel
              noteContent={content}
              noteTitle={title || "Nouvelle note"}
              onClose={() => setShowAI(false)}
              isVisible={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}

