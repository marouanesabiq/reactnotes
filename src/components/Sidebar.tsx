"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard, FileText, FolderOpen, UserCircle,
  Bell, LogOut, Search, Menu, X, Shield, Sparkles,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import styles from "./sidebar.module.css";

const navItems = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/notes", label: "Mes Notes", icon: FileText },
  { href: "/folders", label: "Dossiers", icon: FolderOpen },
  { href: "/profile", label: "Profil", icon: UserCircle },
];

const aiNavItems = [
  { href: "/notes/new", label: "Nouvelle note", icon: Sparkles },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<{ id: number; message: string; read: boolean }[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const isSuperuser = Boolean((session?.user as Record<string, unknown>)?.isSuperuser);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = async (id: number) => {
    await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile toggle */}
      <button className={styles.mobileToggle} onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && <div className={styles.overlay} onClick={() => setMobileOpen(false)} />}

      <aside className={`${styles.sidebar} ${mobileOpen ? styles.open : ""}`}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Sparkles size={20} />
          </div>
          <div>
            <span className={styles.logoText}>IntelliNotes</span>
            <span className={styles.logoSub}>AI-Powered Workspace</span>
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Rechercher..."
            className={styles.searchInput}
            onFocus={() => {
              if (pathname !== "/notes") {
                window.location.href = "/notes";
              }
            }}
          />
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          <div className={styles.navSection}>
            <span className={styles.navLabel}>Menu principal</span>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive(item.href) ? styles.active : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                {isActive(item.href) && <div className={styles.activeIndicator} />}
              </Link>
            ))}

            {isSuperuser && (
              <Link
                href="/admin"
                className={`${styles.navItem} ${isActive("/admin") ? styles.active : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <Shield size={18} />
                <span>Administration</span>
              </Link>
            )}
          </div>

          {/* AI Quick Actions */}
          <div className={styles.navSection}>
            <span className={styles.navLabel}>Assistant IA</span>
            {aiNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${styles.aiNavItem} ${isActive(item.href) ? styles.active : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* Bottom */}
        <div className={styles.bottom}>
          {/* Notifications */}
          <div className={styles.notifWrapper}>
            <button
              className={styles.notifBtn}
              onClick={() => setShowNotifs(!showNotifs)}
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className={styles.notifBadge}>{unreadCount}</span>}
              <span>Notifications</span>
            </button>

            {showNotifs && (
              <div className={styles.notifDropdown}>
                <div className={styles.notifHeader}>
                  <span>Notifications</span>
                  <span className="badge badge-violet">{unreadCount} nouvelles</span>
                </div>
                {notifications.length === 0 ? (
                  <div className={styles.notifEmpty}>Aucune notification</div>
                ) : (
                  <div className={styles.notifList}>
                    {notifications.slice(0, 10).map((n) => (
                      <div
                        key={n.id}
                        className={`${styles.notifItem} ${!n.read ? styles.unread : ""}`}
                        onClick={() => markAsRead(n.id)}
                      >
                        <div className={styles.notifDot} />
                        <span>{n.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User */}
          <div className={styles.userSection}>
            <div className="avatar avatar-gradient">
              {(session?.user?.name || "U")[0].toUpperCase()}
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{session?.user?.name || "Utilisateur"}</span>
              <span className={styles.userRole}>{isSuperuser ? "Administrateur" : "Membre"}</span>
            </div>
            <button className="btn-icon" onClick={() => signOut({ callbackUrl: "/login" })} title="Déconnexion">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
