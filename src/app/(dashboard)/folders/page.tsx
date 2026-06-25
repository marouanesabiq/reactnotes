"use client";

import { useState, useEffect, useCallback } from "react";
import { FolderOpen, Plus, Edit3, Trash2, FileText, X } from "lucide-react";
import styles from "./folders.module.css";

interface FolderData {
  id: number; name: string;
  _count: { notes: number };
  notes: { note: { dateModification: string } }[];
}

export default function FoldersPage() {
  const [folders, setFolders] = useState<FolderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const fetchFolders = useCallback(async () => {
    const res = await fetch("/api/folders");
    if (res.ok) setFolders(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchFolders(); }, [fetchFolders]);

  const createFolder = async () => {
    if (!newName.trim()) return;
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim() }),
    });
    if (res.ok) {
      setNewName("");
      setShowCreate(false);
      fetchFolders();
    }
  };

  const renameFolder = async (id: number) => {
    if (!editName.trim()) return;
    await fetch(`/api/folders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName.trim() }),
    });
    setEditId(null);
    fetchFolders();
  };

  const deleteFolder = async (id: number) => {
    if (!confirm("Supprimer ce dossier ?")) return;
    await fetch(`/api/folders/${id}`, { method: "DELETE" });
    fetchFolders();
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dossiers</h1>
          <p className={styles.subtitle}>{folders.length} dossier{folders.length !== 1 ? "s" : ""}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={18} /> Nouveau dossier
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Nouveau dossier</h3>
              <button className="btn-icon" onClick={() => setShowCreate(false)}><X size={18} /></button>
            </div>
            <div className="form-group">
              <label className="label" htmlFor="folder-name">Nom du dossier</label>
              <input id="folder-name" className="input" placeholder="Mon dossier" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus
                onKeyDown={(e) => e.key === "Enter" && createFolder()} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={createFolder} disabled={!newName.trim()}>
                <Plus size={16} /> Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3].map((i) => (
            <div key={i} className={`card ${styles.folderCard}`}>
              <div className="skeleton" style={{ height: 44, width: 44, borderRadius: "var(--radius-md)", marginBottom: 14 }} />
              <div className="skeleton" style={{ height: 18, width: "60%", marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: "40%" }} />
            </div>
          ))}
        </div>
      ) : folders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><FolderOpen size={28} /></div>
          <div className="empty-state-title">Aucun dossier</div>
          <div className="empty-state-text">Créez un dossier pour organiser vos notes.</div>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Créer un dossier
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {folders.map((folder, i) => (
            <div key={folder.id} className={`card card-interactive ${styles.folderCard}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className={styles.folderIcon}>
                <FolderOpen size={22} />
              </div>

              {editId === folder.id ? (
                <div style={{ marginBottom: 10 }}>
                  <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus
                    onKeyDown={(e) => { if (e.key === "Enter") renameFolder(folder.id); if (e.key === "Escape") setEditId(null); }}
                    onBlur={() => renameFolder(folder.id)} />
                </div>
              ) : (
                <h3 className={styles.folderName}>{folder.name}</h3>
              )}

              <div className={styles.folderMeta}>
                <span className={styles.noteCount}>
                  <FileText size={13} /> {folder._count.notes} note{folder._count.notes !== 1 ? "s" : ""}
                </span>
                {folder.notes[0] && (
                  <span className={styles.lastModified}>
                    Modifié le {new Date(folder.notes[0].note.dateModification).toLocaleDateString("fr-FR")}
                  </span>
                )}
              </div>

              <div className={styles.folderActions}>
                <button className="btn-icon" onClick={() => { setEditId(folder.id); setEditName(folder.name); }} title="Renommer">
                  <Edit3 size={14} />
                </button>
                <button className="btn-icon" onClick={() => deleteFolder(folder.id)} title="Supprimer" style={{ color: "var(--accent-red)" }}>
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
