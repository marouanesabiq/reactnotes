"use client";

import { useState, useEffect, useCallback, use, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, Share2, UserPlus, Trash2, Eye, Edit3, Clock,
  History, Crown, X, Check, Search, ChevronDown,
} from "lucide-react";
import styles from "./share.module.css";

interface ShareUser { id: number; username: string; email: string }
interface SharingEntry { id: number; permission: string; user: { id: number; username: string } }
interface Version {
  id: number;
  content: string;
  dateVersion: string;
}

export default function ShareNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [noteTitle, setNoteTitle] = useState("");
  const [sharings, setSharings] = useState<SharingEntry[]>([]);
  const [users, setUsers] = useState<ShareUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ShareUser | null>(null);
  const [permission, setPermission] = useState("V");
  const [sharing, setSharing] = useState(false);
  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchNote = useCallback(async () => {
    const [noteRes, versionsRes] = await Promise.all([
      fetch(`/api/notes/${id}`),
      fetch(`/api/notes/${id}/versions`),
    ]);
    if (noteRes.ok) {
      const note = await noteRes.json();
      setNoteTitle(note.title);
      setSharings(note.sharings || []);
    }
    if (versionsRes.ok) {
      const data = await versionsRes.json();
      setVersions(Array.isArray(data) ? data.slice(0, 8) : []);
    }
  }, [id]);

  // Fetch users on search change
  useEffect(() => {
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/users?q=${encodeURIComponent(search)}`);
      if (res.ok) setUsers(await res.json());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => { fetchNote(); }, [fetchNote]);

  const handleShare = async () => {
    if (!selectedUser) return;
    setSharing(true);
    setErrorMsg("");
    const res = await fetch(`/api/notes/${id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: selectedUser.id, permission }),
    });
    if (res.ok) {
      setSelectedUser(null);
      setSearch("");
      setSuccessMsg(`✅ ${selectedUser.username} a été invité avec succès !`);
      setTimeout(() => setSuccessMsg(""), 4000);
      fetchNote();
    } else {
      const data = await res.json();
      setErrorMsg(data.error || "Une erreur est survenue.");
      setTimeout(() => setErrorMsg(""), 4000);
    }
    setSharing(false);
  };

  const handleRemove = async (sharingId: number) => {
    if (!confirm("Supprimer ce partage ?")) return;
    await fetch(`/api/notes/${id}/share?sharingId=${sharingId}`, { method: "DELETE" });
    setSharings((prev) => prev.filter((s) => s.id !== sharingId));
  };

  const updatePermission = async (sharingId: number, newPerm: string) => {
    await fetch(`/api/notes/${id}/share`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sharingId, permission: newPerm }),
    }).catch(() => {});
    setSharings((prev) =>
      prev.map((s) => (s.id === sharingId ? { ...s, permission: newPerm } : s))
    );
  };

  function timeAgo(date: string) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "À l'instant";
    if (mins < 60) return `Il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }

  // Filter out already shared users
  const availableUsers = users.filter(
    (u) => !sharings.some((s) => s.user.id === u.id)
  );

  return (
    <div className={styles.page} style={{ animation: "slideUp var(--transition-base) ease" }}>
      {/* Header */}
      <div className={styles.header}>
        <Link href={`/notes/${id}`} className={styles.backBtn}>
          <ArrowLeft size={16} />
        </Link>
        <div className={styles.headerInfo}>
          <nav className={styles.breadcrumb}>
            <Link href="/notes" className={styles.breadcrumbLink}>Notes</Link>
            <span>/</span>
            <span className={styles.breadcrumbCurrent}>{noteTitle || "..."}</span>
          </nav>
          <h1 className={styles.pageTitle}>Espace de Collaboration</h1>
        </div>
        <div className={styles.headerRight}>
          <Link href={`/notes/${id}/edit`} className={styles.editBtn}>
            <Edit3 size={14} /> Modifier la note
          </Link>
          <div className={styles.memberCount}>
            <span>{sharings.length + 1}</span> membres
          </div>
        </div>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className={styles.successAlert}>
          <Check size={14} /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className={styles.errorAlert}>
          <X size={14} /> {errorMsg}
        </div>
      )}

      <div className={styles.layout}>
        {/* Main: Sharing management */}
        <div className={styles.mainCol}>
          {/* Add members */}
          <div className={`card ${styles.addSection}`}>
            <h2 className={styles.cardTitle}>
              <UserPlus size={16} /> Inviter un collaborateur
            </h2>
            <div className={styles.addForm}>
              {/* Searchable user picker */}
              <div className={styles.userPickerRow}>
                <div className={styles.searchFieldWrap} ref={searchRef}>
                  <div className={styles.searchFieldInner}>
                    <Search size={14} className={styles.searchIcon} />
                    <input
                      className={styles.searchInput}
                      placeholder={selectedUser ? selectedUser.username : "Rechercher un utilisateur..."}
                      value={selectedUser ? "" : search}
                      onFocus={() => setShowDropdown(true)}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setSelectedUser(null);
                        setShowDropdown(true);
                      }}
                    />
                    {selectedUser && (
                      <div className={styles.selectedChip}>
                        <span className={styles.chipAvatar}>
                          {selectedUser.username[0].toUpperCase()}
                        </span>
                        <span className={styles.chipName}>{selectedUser.username}</span>
                        <button
                          className={styles.chipRemove}
                          onClick={() => { setSelectedUser(null); setSearch(""); }}
                        >
                          <X size={11} />
                        </button>
                      </div>
                    )}
                    {!selectedUser && (
                      <ChevronDown size={14} className={styles.chevron} />
                    )}
                  </div>

                  {showDropdown && !selectedUser && (
                    <div className={styles.userDropdown}>
                      {availableUsers.length === 0 ? (
                        <div className={styles.dropdownEmpty}>
                          {search ? "Aucun utilisateur trouvé" : "Tapez pour rechercher..."}
                        </div>
                      ) : (
                        availableUsers.map((u) => (
                          <button
                            key={u.id}
                            className={styles.dropdownItem}
                            onMouseDown={() => {
                              setSelectedUser(u);
                              setSearch("");
                              setShowDropdown(false);
                            }}
                          >
                            <div className={styles.dropdownAvatar}>
                              {u.username[0].toUpperCase()}
                            </div>
                            <div className={styles.dropdownInfo}>
                              <span className={styles.dropdownName}>{u.username}</span>
                              <span className={styles.dropdownEmail}>{u.email}</span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Permission toggle */}
                <div className={styles.permSelect}>
                  <button
                    className={`${styles.permOpt} ${permission === "V" ? styles.permOptActive : ""}`}
                    onClick={() => setPermission("V")}
                  >
                    <Eye size={13} /> Lecture
                  </button>
                  <button
                    className={`${styles.permOpt} ${permission === "E" ? styles.permOptActive : ""}`}
                    onClick={() => setPermission("E")}
                  >
                    <Edit3 size={13} /> Édition
                  </button>
                </div>

                {/* Inviter button */}
                <button
                  className={`btn btn-primary ${styles.inviteBtn}`}
                  onClick={handleShare}
                  disabled={sharing || !selectedUser}
                >
                  {sharing ? (
                    <span className="spinner" style={{ width: 14, height: 14 }} />
                  ) : (
                    <Share2 size={14} />
                  )}
                  {sharing ? "Envoi..." : "Inviter"}
                </button>
              </div>
            </div>
          </div>

          {/* Access table */}
          <div className={`card ${styles.accessSection}`}>
            <div className={styles.accessHeader}>
              <h2 className={styles.cardTitle}>
                <Eye size={16} /> Qui a accès
              </h2>
              <span className={styles.memberCountBadge}>{sharings.length + 1} personnes</span>
            </div>

            <div className={styles.accessTable}>
              {/* Header row */}
              <div className={styles.tableHeader}>
                <span>Utilisateur</span>
                <span>Rôle</span>
                <span>Permissions</span>
                <span></span>
              </div>

              {/* Owner row */}
              <div className={styles.tableRow}>
                <div className={styles.userCell}>
                  <div className={`${styles.userAvatar} ${styles.ownerAvatar}`}>
                    <Crown size={14} />
                  </div>
                  <div className={styles.userInfo}>
                    <span className={styles.userName}>Vous (propriétaire)</span>
                  </div>
                </div>
                <div className={styles.roleCell}>
                  <span className={`badge badge-violet ${styles.roleBadge}`}>Propriétaire</span>
                </div>
                <div className={styles.permCell}>
                  <span className={styles.permFull}>Contrôle total</span>
                </div>
                <div />
              </div>

              {/* Shared users */}
              {sharings.map((s) => (
                <div key={s.id} className={styles.tableRow}>
                  <div className={styles.userCell}>
                    <div className={styles.userAvatar}>
                      {s.user.username[0].toUpperCase()}
                    </div>
                    <div className={styles.userInfo}>
                      <span className={styles.userName}>{s.user.username}</span>
                    </div>
                  </div>
                  <div className={styles.roleCell}>
                    <span className={`badge ${s.permission === "E" ? "badge-green" : "badge-orange"}`}>
                      {s.permission === "E" ? "Éditeur" : "Lecteur"}
                    </span>
                  </div>
                  <div className={styles.permCell}>
                    <div className={styles.permToggle}>
                      <button
                        className={`${styles.permBtn} ${s.permission === "V" ? styles.permBtnActive : ""}`}
                        onClick={() => updatePermission(s.id, "V")}
                      >
                        <Eye size={12} /> Lecture
                      </button>
                      <button
                        className={`${styles.permBtn} ${s.permission === "E" ? styles.permBtnActive : ""}`}
                        onClick={() => updatePermission(s.id, "E")}
                      >
                        <Edit3 size={12} /> Modification
                      </button>
                    </div>
                  </div>
                  <div>
                    <button
                      className={styles.removeBtn}
                      onClick={() => handleRemove(s.id)}
                      title="Retirer l'accès"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {sharings.length === 0 && (
                <div className={styles.emptyAccess}>
                  <UserPlus size={28} style={{ color: "var(--text-muted)", marginBottom: 8 }} />
                  <p>Cette note n&apos;est partagée avec personne.</p>
                  <p style={{ fontSize: "0.75rem", marginTop: 4 }}>Utilisez le formulaire ci-dessus pour inviter des collaborateurs.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Version History */}
        <div className={styles.sideCol}>
          <div className={`card ${styles.historySection}`}>
            <div className={styles.historyHeader}>
              <h2 className={styles.cardTitle}>
                <History size={16} /> Historique des versions
              </h2>
            </div>

            {versions.length === 0 ? (
              <div className={styles.emptyHistory}>
                <Clock size={24} style={{ color: "var(--text-muted)", marginBottom: 8 }} />
                <p>Aucune version sauvegardée</p>
                <p style={{ fontSize: "0.75rem", marginTop: 4, color: "var(--text-muted)" }}>
                  Les versions sont créées automatiquement lors des modifications.
                </p>
              </div>
            ) : (
              <div className={styles.versionList}>
                {/* Current version */}
                <div className={`${styles.versionItem} ${styles.versionCurrent}`}>
                  <div className={styles.versionDot} style={{ background: "var(--accent-violet)" }} />
                  <div className={styles.versionBody}>
                    <span className={styles.versionLabel}>Version actuelle</span>
                    <span className={styles.versionTime}>En cours</span>
                  </div>
                </div>

                {versions.map((v, i) => (
                  <div key={v.id} className={styles.versionItem}>
                    <div className={styles.versionDot} />
                    <div className={styles.versionBody}>
                      <span className={styles.versionLabel}>Révision #{versions.length - i}</span>
                      <span className={styles.versionTime}>{timeAgo(v.dateVersion)}</span>
                      <span className={styles.versionPreview}>
                        {v.content.replace(/Titre:.*\n---\n/, "").slice(0, 60)}...
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Link href={`/notes/${id}/versions`} className={styles.viewHistoryBtn}>
              <History size={13} /> Voir l&apos;historique complet
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
