"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles, X, Send, Loader2, Copy, Check,
  FileText, Wand2, MessageSquare, RotateCcw, CheckCircle2, Languages, Plus,
} from "lucide-react";
import styles from "./AIPanel.module.css";

type Tab = "summary" | "correction" | "rewrite" | "chat" | "translation";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface Correction {
  original: string;
  suggestion: string;
  type: "grammaire" | "style" | "orthographe";
  explanation: string;
}

interface AIPanelProps {
  noteContent: string;
  noteTitle: string;
  onClose?: () => void;
  isVisible: boolean;
}

export default function AIPanel({ noteContent, noteTitle, onClose, isVisible }: AIPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("summary");

  // Summary state
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Correction state
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [correctionScore, setCorrectionScore] = useState<number | null>(null);
  const [correctionMsg, setCorrectionMsg] = useState("");
  const [correctionLoading, setCorrectionLoading] = useState(false);

  // Rewrite state
  const [rewriteStyle, setRewriteStyle] = useState("formal");
  const [rewriteResult, setRewriteResult] = useState("");
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Translation state
  const [translationLang, setTranslationLang] = useState("en");
  const [translationResult, setTranslationResult] = useState("");
  const [translationLoading, setTranslationLoading] = useState(false);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Bonjour ! Je suis votre assistant **IntelliNotes** 🤖\n\nJe peux vous aider avec la note **"${noteTitle}"** :\n- 📋 Résumer le contenu\n- ✅ Extraire les tâches\n- 💡 Suggérer des améliorations\n- ❓ Répondre à vos questions\n\nQue souhaitez-vous faire ?`,
      timestamp: new Date(),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // --- Helper to check if note content is empty ---
  const isNoteEmpty = () => {
    if (!noteContent) return true;
    return noteContent.replace(/<[^>]*>/g, "").trim() === "";
  };

  // --- Summary ---
  const handleSummarize = async () => {
    if (isNoteEmpty()) {
      setSummary("Veuillez saisir du contenu dans votre note avant de la résumer.");
      return;
    }
    setSummaryLoading(true);
    setSummary("");
    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: noteContent, title: noteTitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSummary(data.error || "Impossible de résumer.");
      } else {
        setSummary(data.summary || "Impossible de résumer.");
      }
    } catch {
      setSummary("Erreur lors du résumé.");
    } finally {
      setSummaryLoading(false);
    }
  };

  // --- Correction ---
  const handleCorrect = async () => {
    if (isNoteEmpty()) {
      setCorrectionMsg("Veuillez saisir du contenu dans votre note avant de lancer l'analyse.");
      return;
    }
    setCorrectionLoading(true);
    setCorrections([]);
    setCorrectionScore(null);
    try {
      const res = await fetch("/api/ai/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: noteContent }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCorrectionMsg(data.error || "Erreur lors de la correction.");
      } else {
        setCorrections(data.corrections || []);
        setCorrectionScore(data.score ?? null);
        setCorrectionMsg(data.message || "");
      }
    } catch {
      setCorrectionMsg("Erreur lors de la correction.");
    } finally {
      setCorrectionLoading(false);
    }
  };

  // --- Rewrite ---
  const handleRewrite = async () => {
    if (isNoteEmpty()) {
      setRewriteResult("Veuillez saisir du contenu dans votre note avant de la reformuler.");
      return;
    }
    setRewriteLoading(true);
    setRewriteResult("");
    try {
      const res = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: noteContent, style: rewriteStyle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRewriteResult(data.error || "Impossible de reformuler.");
      } else {
        setRewriteResult(data.rewritten || "Impossible de reformuler.");
      }
    } catch {
      setRewriteResult("Erreur lors de la reformulation.");
    } finally {
      setRewriteLoading(false);
    }
  };

  // --- Translation ---
  const handleTranslate = async () => {
    if (isNoteEmpty()) {
      setTranslationResult("Veuillez saisir du contenu dans votre note avant de la traduire.");
      return;
    }
    setTranslationLoading(true);
    setTranslationResult("");
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: noteContent, lang: translationLang }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTranslationResult(data.error || "Impossible de traduire.");
      } else {
        setTranslationResult(data.translated || "Impossible de traduire.");
      }
    } catch {
      setTranslationResult("Erreur lors de la traduction.");
    } finally {
      setTranslationLoading(false);
    }
  };


  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- Chat ---
  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg: ChatMessage = { role: "user", content: chatInput, timestamp: new Date() };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: chatInput, noteContent, noteTitle }),
      });
      const data = await res.json();
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response, timestamp: new Date() },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Désolé, une erreur s'est produite.", timestamp: new Date() },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "summary", label: "Résumé", icon: <FileText size={14} /> },
    { id: "correction", label: "Correction", icon: <CheckCircle2 size={14} /> },
    { id: "rewrite", label: "Reformule", icon: <Wand2 size={14} /> },
    { id: "translation", label: "Traduction", icon: <Languages size={14} /> },
    { id: "chat", label: "Chat", icon: <MessageSquare size={14} /> },
  ];

  const renderMarkdown = (text: string) => {
    return text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");
  };

  if (!isVisible) return null;

  return (
    <div className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.aiIcon}>
            <Sparkles size={16} />
          </div>
          <div>
            <span className={styles.headerTitle}>Assistant IA</span>
            <span className={styles.headerSub}>IntelliNotes AI</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Link
            href="/notes/new"
            className={styles.newNoteBtn}
            title="Nouvelle note"
          >
            <Plus size={13} />
            Nouvelle note
          </Link>
          {onClose && (
            <button className={styles.closeBtn} onClick={onClose} title="Fermer">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className={styles.content}>
        {/* SUMMARY TAB */}
        {activeTab === "summary" && (
          <div className={styles.tabContent}>
            <p className={styles.tabDesc}>
              Obtenez un résumé intelligent de votre note en un clic.
            </p>
            <button
              className={styles.actionBtn}
              onClick={handleSummarize}
              disabled={summaryLoading}
            >
              {summaryLoading ? <Loader2 size={14} className={styles.spin} /> : <Sparkles size={14} />}
              {summaryLoading ? "Analyse en cours..." : "Résumer la note"}
            </button>

            {summaryLoading && (
              <div className={styles.loadingDots}>
                <span />
                <span />
                <span />
              </div>
            )}

            {summary && !summaryLoading && (
              <div className={styles.resultBox}>
                <div className={styles.resultHeader}>
                  <span className={styles.resultLabel}>Résumé généré</span>
                  <button
                    className={styles.copyBtn}
                    onClick={() => handleCopy(summary)}
                    title="Copier"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </div>
                <div
                  className={styles.resultText}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(summary) }}
                />
              </div>
            )}
          </div>
        )}

        {/* CORRECTION TAB */}
        {activeTab === "correction" && (
          <div className={styles.tabContent}>
            <p className={styles.tabDesc}>
              Analysez votre texte pour détecter les fautes et améliorer le style.
            </p>
            <button
              className={styles.actionBtn}
              onClick={handleCorrect}
              disabled={correctionLoading}
            >
              {correctionLoading ? <Loader2 size={14} className={styles.spin} /> : <CheckCircle2 size={14} />}
              {correctionLoading ? "Analyse en cours..." : "Analyser le texte"}
            </button>

            {correctionLoading && (
              <div className={styles.loadingDots}>
                <span />
                <span />
                <span />
              </div>
            )}

            {correctionMsg && !correctionLoading && (
              <div className={styles.scoreSection}>
                {correctionScore !== null && (
                  <div className={styles.scoreCircle}>
                    <svg viewBox="0 0 36 36" className={styles.scoreRing}>
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="var(--bg-glass)"
                        strokeWidth="3"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke={correctionScore >= 80 ? "var(--accent-green)" : correctionScore >= 60 ? "var(--accent-orange)" : "var(--accent-red)"}
                        strokeWidth="3"
                        strokeDasharray={`${correctionScore}, 100`}
                      />
                    </svg>
                    <span className={styles.scoreValue}>{correctionScore}</span>
                  </div>
                )}
                <div
                  className={styles.correctionMsg}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(correctionMsg) }}
                />
              </div>
            )}

            {corrections.length > 0 && !correctionLoading && (
              <div className={styles.correctionList}>
                {corrections.map((c, i) => (
                  <div key={i} className={styles.correctionItem}>
                    <div className={styles.correctionBadge} data-type={c.type}>
                      {c.type === "grammaire" ? "G" : c.type === "style" ? "S" : "O"}
                    </div>
                    <div className={styles.correctionBody}>
                      <div className={styles.correctionChange}>
                        <span className={styles.correctionOld}>{c.original}</span>
                        <span className={styles.correctionArrow}>→</span>
                        <span className={styles.correctionNew}>{c.suggestion}</span>
                      </div>
                      <p className={styles.correctionExpl}>{c.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REWRITE TAB */}
        {activeTab === "rewrite" && (
          <div className={styles.tabContent}>
            <p className={styles.tabDesc}>
              Reformulez votre texte dans un style différent.
            </p>

            <div className={styles.styleSelector}>
              {[
                { val: "formal", label: "Formel" },
                { val: "professional", label: "Professionnel" },
                { val: "concise", label: "Concis" },
              ].map((s) => (
                <button
                  key={s.val}
                  className={`${styles.styleBtn} ${rewriteStyle === s.val ? styles.styleBtnActive : ""}`}
                  onClick={() => setRewriteStyle(s.val)}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <button
              className={styles.actionBtn}
              onClick={handleRewrite}
              disabled={rewriteLoading}
            >
              {rewriteLoading ? <Loader2 size={14} className={styles.spin} /> : <Wand2 size={14} />}
              {rewriteLoading ? "Reformulation..." : "Reformuler le texte"}
            </button>

            {rewriteLoading && (
              <div className={styles.loadingDots}>
                <span />
                <span />
                <span />
              </div>
            )}

            {rewriteResult && !rewriteLoading && (
              <div className={styles.resultBox}>
                <div className={styles.resultHeader}>
                  <span className={styles.resultLabel}>Texte reformulé</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      className={styles.copyBtn}
                      onClick={() => handleCopy(rewriteResult)}
                      title="Copier"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                    <button
                      className={styles.copyBtn}
                      onClick={() => setRewriteResult("")}
                      title="Effacer"
                    >
                      <RotateCcw size={12} />
                    </button>
                  </div>
                </div>
                <div className={styles.resultText}>{rewriteResult}</div>
              </div>
            )}
          </div>
        )}

        {/* TRANSLATION TAB */}
        {activeTab === "translation" && (
          <div className={styles.tabContent}>
            <p className={styles.tabDesc}>
              Traduisez votre texte dans une autre langue.
            </p>

            <div className={styles.styleSelector}>
              {[
                { val: "en", label: "Anglais" },
                { val: "es", label: "Espagnol" },
                { val: "de", label: "Allemand" },
                { val: "ar", label: "Arabe" },
              ].map((lang) => (
                <button
                  key={lang.val}
                  className={`${styles.styleBtn} ${translationLang === lang.val ? styles.styleBtnActive : ""}`}
                  onClick={() => setTranslationLang(lang.val)}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              className={styles.actionBtn}
              onClick={handleTranslate}
              disabled={translationLoading}
            >
              {translationLoading ? <Loader2 size={14} className={styles.spin} /> : <Languages size={14} />}
              {translationLoading ? "Traduction..." : "Traduire le texte"}
            </button>

            {translationLoading && (
              <div className={styles.loadingDots}>
                <span />
                <span />
                <span />
              </div>
            )}

            {translationResult && !translationLoading && (
              <div className={styles.resultBox}>
                <div className={styles.resultHeader}>
                  <span className={styles.resultLabel}>Texte traduit</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      className={styles.copyBtn}
                      onClick={() => handleCopy(translationResult)}
                      title="Copier"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                    <button
                      className={styles.copyBtn}
                      onClick={() => setTranslationResult("")}
                      title="Effacer"
                    >
                      <RotateCcw size={12} />
                    </button>
                  </div>
                </div>
                <div
                  className={styles.resultText}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(translationResult) }}
                />
              </div>
            )}
          </div>
        )}

        {/* CHAT TAB */}
        {activeTab === "chat" && (
          <div className={styles.chatContainer}>
            <div className={styles.chatMessages}>
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`${styles.chatMsg} ${msg.role === "user" ? styles.chatUser : styles.chatAssistant}`}
                >
                  {msg.role === "assistant" && (
                    <div className={styles.chatAvatar}>
                      <Sparkles size={12} />
                    </div>
                  )}
                  <div
                    className={styles.chatBubble}
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                  />
                </div>
              ))}
              {chatLoading && (
                <div className={`${styles.chatMsg} ${styles.chatAssistant}`}>
                  <div className={styles.chatAvatar}>
                    <Sparkles size={12} />
                  </div>
                  <div className={styles.chatBubble}>
                    <div className={styles.typingDots}>
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChat} className={styles.chatForm}>
              <input
                className={styles.chatInput}
                placeholder="Posez une question sur cette note..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={chatLoading}
              />
              <button
                type="submit"
                className={styles.chatSend}
                disabled={chatLoading || !chatInput.trim()}
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
