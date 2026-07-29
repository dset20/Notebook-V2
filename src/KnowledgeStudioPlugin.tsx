import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Trash2,
  MessageSquare,
  BookCheck,
  Headphones,
  Clock,
  StickyNote,
  Sparkles,
  X,
  Play,
  Radio,
  Send,
  ArrowLeft,
  Code,
  Copy,
  Check
} from "lucide-react";
import { Notebook, Source, Note, ChatMessage, StudyGuide, PodcastScript, TimelineEvent } from "./types";
import { SourceManager } from "./components/SourceManager";
import { ChatTab } from "./components/ChatTab";
import { StudyGuideTab } from "./components/StudyGuideTab";
import { PodcastTab } from "./components/PodcastTab";
import { TimelineTab } from "./components/TimelineTab";
import { NotesTab } from "./components/NotesTab";
import { SourceViewerModal } from "./components/SourceViewerModal";

export interface KnowledgeStudioPluginProps {
  /** Mode d'affichage : 'embedded' (intégré dans un conteneur parent) ou 'modal' (fenêtre flottante) */
  mode?: 'embedded' | 'modal';
  /** Si mode='modal', détermine si la modale est ouverte */
  isOpen?: boolean;
  /** Callback lors de la fermeture de la modale */
  onClose?: () => void;
  /** ID du carnet par défaut à sélectionner */
  defaultNotebookId?: string;
  /** Classes CSS additionnelles pour le conteneur racine */
  className?: string;
  /** Callback lorsqu'un changement de carnet ou de données se produit */
  onDataChange?: (notebooks: Notebook[]) => void;
}

export const KnowledgeStudioPlugin: React.FC<KnowledgeStudioPluginProps> = ({
  mode = 'embedded',
  isOpen = true,
  onClose,
  defaultNotebookId,
  className = '',
  onDataChange
}) => {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [activeNotebookId, setActiveNotebookId] = useState<string>(defaultNotebookId || "");
  const [loading, setLoading] = useState<boolean>(true);
  const [activeModalTab, setActiveModalTab] = useState<"none" | "sources" | "chat" | "study_guide" | "podcast" | "timeline" | "notes">("none");
  const [viewingSource, setViewingSource] = useState<Source | null>(null);
  const [isNewNotebookOpen, setIsNewNotebookOpen] = useState(false);
  const [isIntegrationCodeOpen, setIsIntegrationCodeOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  
  const [quickInput, setQuickInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    fetchNotebooks();
  }, []);

  const fetchNotebooks = async () => {
    try {
      const res = await fetch("/api/notebooks");
      const data = await res.json();
      setNotebooks(data);
      if (data.length > 0 && !activeNotebookId) {
        setActiveNotebookId(data[0].id);
      }
      if (onDataChange) onDataChange(data);
    } catch (err) {
      console.error("Error fetching notebooks:", err);
    } finally {
      setLoading(false);
    }
  };

  const activeNotebook = notebooks.find((n) => n.id === activeNotebookId);

  const handleCreateNotebook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await fetch("/api/notebooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, description: newDesc })
      });
      const created = await res.json();
      const updated = [created, ...notebooks];
      setNotebooks(updated);
      setActiveNotebookId(created.id);
      setNewTitle("");
      setNewDesc("");
      setIsNewNotebookOpen(false);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error creating notebook:", err);
    }
  };

  const handleDeleteNotebook = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (notebooks.length <= 1) {
      alert("Vous devez conserver au moins un carnet.");
      return;
    }
    if (!confirm("Voulez-vous vraiment supprimer ce carnet ?")) return;
    try {
      await fetch(`/api/notebooks/${id}`, { method: "DELETE" });
      const updated = notebooks.filter((n) => n.id !== id);
      setNotebooks(updated);
      if (activeNotebookId === id) {
        setActiveNotebookId(updated[0].id);
      }
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error deleting notebook:", err);
    }
  };

  const handleAddSource = async (sourceData: { title: string; type: string; content: string }) => {
    if (!activeNotebook) return;
    try {
      const res = await fetch(`/api/notebooks/${activeNotebook.id}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sourceData)
      });
      const newSource = await res.json();
      const updated = notebooks.map((n) =>
        n.id === activeNotebook.id ? { ...n, sources: [...n.sources, newSource] } : n
      );
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error adding source:", err);
    }
  };

  const handleDeleteSource = async (sourceId: string) => {
    if (!activeNotebook) return;
    try {
      await fetch(`/api/notebooks/${activeNotebook.id}/sources/${sourceId}`, { method: "DELETE" });
      const updated = notebooks.map((n) =>
        n.id === activeNotebook.id
          ? { ...n, sources: n.sources.filter((s) => s.id !== sourceId) }
          : n
      );
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error deleting source:", err);
    }
  };

  const handleAddNote = async (noteData: { title: string; content: string }) => {
    if (!activeNotebook) return;
    try {
      const res = await fetch(`/api/notebooks/${activeNotebook.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noteData)
      });
      const newNote = await res.json();
      const updated = notebooks.map((n) =>
        n.id === activeNotebook.id ? { ...n, notes: [newNote, ...n.notes] } : n
      );
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error adding note:", err);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!activeNotebook) return;
    try {
      await fetch(`/api/notebooks/${activeNotebook.id}/notes/${noteId}`, { method: "DELETE" });
      const updated = notebooks.map((n) =>
        n.id === activeNotebook.id
          ? { ...n, notes: n.notes.filter((note) => note.id !== noteId) }
          : n
      );
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!activeNotebook) return;
    setChatLoading(true);
    try {
      const res = await fetch(`/api/notebooks/${activeNotebook.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      const modelMsg = await res.json();
      const updated = notebooks.map((n) =>
        n.id === activeNotebook.id
          ? { ...n, chatHistory: [...n.chatHistory, { role: "user", content: message, id: `u-${Date.now()}`, timestamp: new Date().toISOString() }, modelMsg] }
          : n
      );
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateStudyGuide = async () => {
    if (!activeNotebook) return;
    try {
      const res = await fetch(`/api/notebooks/${activeNotebook.id}/generate-study-guide`, { method: "POST" });
      const studyGuide = await res.json();
      const updated = notebooks.map((n) => (n.id === activeNotebook.id ? { ...n, studyGuide } : n));
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error generating study guide:", err);
    }
  };

  const handleGeneratePodcast = async () => {
    if (!activeNotebook) return;
    try {
      const res = await fetch(`/api/notebooks/${activeNotebook.id}/generate-podcast`, { method: "POST" });
      const podcastScript = await res.json();
      const updated = notebooks.map((n) => (n.id === activeNotebook.id ? { ...n, podcastScript } : n));
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error generating podcast:", err);
    }
  };

  const handleGenerateTimeline = async () => {
    if (!activeNotebook) return;
    try {
      const res = await fetch(`/api/notebooks/${activeNotebook.id}/generate-timeline`, { method: "POST" });
      const timeline = await res.json();
      const updated = notebooks.map((n) => (n.id === activeNotebook.id ? { ...n, timeline } : n));
      setNotebooks(updated);
      if (onDataChange) onDataChange(updated);
    } catch (err) {
      console.error("Error generating timeline:", err);
    }
  };

  if (mode === 'modal' && !isOpen) return null;

  if (loading) {
    return (
      <div className="bg-slate-50 flex items-center justify-center p-8 font-sans rounded-2xl">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-indigo-600 animate-spin" />
          <span className="text-slate-700 font-medium text-sm">Chargement du plugin Knowledge Studio...</span>
        </div>
      </div>
    );
  }

  const lastModelMsg = activeNotebook?.chatHistory.slice().reverse().find(m => m.role === "model")?.content || "Posez une question sur vos sources...";
  const latestNote = activeNotebook?.notes[0];

  const pluginContainerClass = mode === 'modal'
    ? "fixed inset-4 md:inset-10 bg-slate-50 border border-slate-200 rounded-3xl shadow-2xl z-50 flex flex-col p-6 overflow-hidden animate-fadeIn"
    : `bg-slate-50 flex flex-col p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm w-full font-sans text-slate-900 ${className}`;

  const integrationCodeSnippet = `import React from 'react';
import { KnowledgeStudioPlugin } from './components/KnowledgeStudioPlugin';

export function MyApp() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Mon Application Principale</h1>
      {/* Intégration du plugin Knowledge Studio */}
      <KnowledgeStudioPlugin 
        mode="embedded" 
        onDataChange={(notebooks) => console.log("Carnets mis à jour:", notebooks)}
      />
    </div>
  );
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(integrationCodeSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className={pluginContainerClass}>
      {/* Top Navigation Bar */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">
            N
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold leading-tight">Knowledge Studio (Plugin)</h1>
              <select
                value={activeNotebookId}
                onChange={(e) => setActiveNotebookId(e.target.value)}
                className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg px-2.5 py-1 font-semibold text-slate-700 outline-none transition-colors cursor-pointer"
              >
                {notebooks.map((nb) => (
                  <option key={nb.id} value={nb.id}>{nb.title}</option>
                ))}
              </select>
            </div>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase mt-0.5">
              {activeNotebook?.description || "Plugin intégrable React"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsIntegrationCodeOpen(true)}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200"
            title="Code d'intégration du plugin"
          >
            <Code className="w-4 h-4 text-indigo-600" /> Code d'intégration
          </button>
          <button
            onClick={() => setIsNewNotebookOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Nouveau carnet
          </button>
          {mode === 'modal' && onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Fullscreen Sub-view Modal if activeModalTab !== 'none' */}
      {activeModalTab !== "none" && activeNotebook ? (
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col animate-fadeIn overflow-hidden">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4 shrink-0">
            <h2 className="text-lg font-bold text-slate-900 capitalize flex items-center gap-2">
              <button
                onClick={() => setActiveModalTab("none")}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
                title="Retour au Bento Grid"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              {activeModalTab === "sources" && "Gestion des Sources"}
              {activeModalTab === "chat" && "Assistant Chat & Sources"}
              {activeModalTab === "study_guide" && "Guide d'Étude & Quiz"}
              {activeModalTab === "podcast" && "Audio Overview (Podcast)"}
              {activeModalTab === "timeline" && "Frise Chronologique"}
              {activeModalTab === "notes" && "Notes du Carnet"}
            </h2>
            <button
              onClick={() => setActiveModalTab("none")}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1">
            {activeModalTab === "sources" && (
              <SourceManager
                sources={activeNotebook.sources}
                onAddSource={handleAddSource}
                onDeleteSource={handleDeleteSource}
                onViewSource={(src) => setViewingSource(src)}
              />
            )}
            {activeModalTab === "chat" && (
              <ChatTab
                notebookId={activeNotebook.id}
                chatHistory={activeNotebook.chatHistory}
                sources={activeNotebook.sources}
                onSendMessage={handleSendMessage}
              />
            )}
            {activeModalTab === "study_guide" && (
              <StudyGuideTab
                notebookId={activeNotebook.id}
                studyGuide={activeNotebook.studyGuide}
                onGenerate={handleGenerateStudyGuide}
              />
            )}
            {activeModalTab === "podcast" && (
              <PodcastTab
                notebookId={activeNotebook.id}
                podcastScript={activeNotebook.podcastScript}
                onGenerate={handleGeneratePodcast}
              />
            )}
            {activeModalTab === "timeline" && (
              <TimelineTab
                notebookId={activeNotebook.id}
                timeline={activeNotebook.timeline}
                onGenerate={handleGenerateTimeline}
              />
            )}
            {activeModalTab === "notes" && (
              <NotesTab
                notebookId={activeNotebook.id}
                notes={activeNotebook.notes}
                onAddNote={handleAddNote}
                onDeleteNote={handleDeleteNote}
              />
            )}
          </div>
        </div>
      ) : activeNotebook ? (
        /* Bento Grid Layout */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow overflow-y-auto">
          
          {/* Sources Panel (Left Column - 3 cols) */}
          <div className="md:col-span-3 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-sm flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600" /> Sources
              </h2>
              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full font-bold text-slate-500">
                {activeNotebook.sources.length} FICHIERS
              </span>
            </div>
            
            <div 
              onClick={() => setActiveModalTab("sources")}
              className="space-y-2 overflow-y-auto pr-1 max-h-[260px] cursor-pointer"
            >
              {activeNotebook.sources.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  Aucune source. Cliquez pour ajouter.
                </div>
              ) : (
                activeNotebook.sources.map((src, idx) => (
                  <div
                    key={src.id}
                    className={`p-3 border rounded-xl transition-all ${
                      idx === 0 ? "border-indigo-100 bg-indigo-50/70" : "border-slate-100 bg-slate-50 hover:bg-indigo-50/30"
                    }`}
                  >
                    <p className={`text-xs font-bold truncate ${idx === 0 ? "text-indigo-700" : "text-slate-800"}`}>
                      {src.title}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate">{src.content.substring(0, 50)}...</p>
                  </div>
                ))
              )}
            </div>

            <div className="mt-auto pt-4">
              <button
                onClick={() => setActiveModalTab("sources")}
                className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:border-indigo-300 hover:text-indigo-600 bg-white transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <Plus className="w-4 h-4" /> Gérer & Ajouter des sources
              </button>
            </div>
          </div>

          {/* AI Chat Interface (Center Large - 6 cols) */}
          <div className="md:col-span-6 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" /> Assistant de Recherche IA
              </h3>
              <button
                onClick={() => setActiveModalTab("chat")}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                Ouvrir le chat complet →
              </button>
            </div>

            <div className="flex-grow space-y-4 my-2 overflow-y-auto max-h-[220px] pr-1">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none">
                  <p className="text-sm leading-relaxed text-slate-700 line-clamp-4">
                    {lastModelMsg}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickInput.trim() || chatLoading) return;
                const msg = quickInput;
                setQuickInput("");
                handleSendMessage(msg);
                setActiveModalTab("chat");
              }}
              className="relative mt-2"
            >
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Posez une question sur vos sources..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 pr-12 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center justify-center text-white shadow-md transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Audio Overview (Top Right - 3 cols) */}
          <div
            onClick={() => setActiveModalTab("podcast")}
            className="md:col-span-3 bg-indigo-900 rounded-2xl p-5 flex flex-col justify-between text-white relative overflow-hidden cursor-pointer group shadow-md"
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs font-bold opacity-80 uppercase tracking-tight flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-indigo-300" /> Audio Overview
                </h3>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">Podcast</span>
              </div>
              <p className="text-lg font-bold leading-tight group-hover:text-indigo-200 transition-colors">
                Générer la discussion d'experts
              </p>
            </div>

            <div className="flex items-center gap-3 relative z-10 mt-6">
              <div className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm transition-all">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
              <div className="flex-grow h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div className="w-1/3 h-full bg-indigo-400 rounded-full shadow-[0_0_8px_rgba(129,140,248,0.8)] animate-pulse"></div>
              </div>
            </div>
            {/* Decorative Abstract Shape */}
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"></div>
          </div>

          {/* Active Note (Bottom Right - 3 cols) */}
          <div
            onClick={() => setActiveModalTab("notes")}
            className="md:col-span-3 bg-amber-50 border border-amber-100 rounded-2xl p-5 flex flex-col justify-between shadow-sm cursor-pointer group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <StickyNote className="w-3.5 h-3.5 text-amber-700" /> Note active
                </h3>
                <span className="text-[10px] text-amber-700 font-bold uppercase tracking-widest bg-amber-200/50 px-2 py-0.5 rounded-md">
                  {latestNote ? "Enregistré" : "Vide"}
                </span>
              </div>
              <h4 className="font-bold text-sm text-amber-900 truncate mb-1">
                {latestNote ? latestNote.title : "Créer votre première note"}
              </h4>
              <p className="text-xs text-amber-800/80 line-clamp-3 leading-relaxed">
                {latestNote ? latestNote.content : "Cliquez ici pour rédiger des notes personnelles et idées clés inspirées par vos sources."}
              </p>
            </div>

            <div className="mt-4 pt-2 border-t border-amber-200/50 flex gap-2 items-center justify-between">
              <span className="text-[10px] text-amber-700 font-semibold">Gérer les notes ({activeNotebook.notes.length}) →</span>
            </div>
          </div>

          {/* Suggested Queries & Tools (Bottom Center - 6 cols) */}
          <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => setActiveModalTab("study_guide")}
              className="bg-white border border-slate-200 rounded-2xl p-4 text-left hover:bg-slate-50 transition-colors group shadow-xs flex flex-col justify-between"
            >
              <div>
                <p className="text-[10px] font-bold text-indigo-600 uppercase mb-1 tracking-wider flex items-center gap-1">
                  <BookCheck className="w-3.5 h-3.5" /> Guide d'Étude & Quiz
                </p>
                <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600">
                  Générer résumés, flashcards et quiz interactifs
                </p>
              </div>
              <span className="text-xs font-medium text-slate-400 group-hover:text-indigo-600 mt-3 flex items-center gap-1">
                Explorer les révisions →
              </span>
            </button>

            <button
              onClick={() => setActiveModalTab("timeline")}
              className="bg-white border border-slate-200 rounded-2xl p-4 text-left hover:bg-slate-50 transition-colors group shadow-xs flex flex-col justify-between"
            >
              <div>
                <p className="text-[10px] font-bold text-indigo-600 uppercase mb-1 tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Frise Chronologique
                </p>
                <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600">
                  Extraire la chronologie des événements clés
                </p>
              </div>
              <span className="text-xs font-medium text-slate-400 group-hover:text-indigo-600 mt-3 flex items-center gap-1">
                Voir la frise →
              </span>
            </button>
          </div>

        </div>
      ) : null}

      {/* Source Viewer Modal */}
      <SourceViewerModal source={viewingSource} onClose={() => setViewingSource(null)} />

      {/* New Notebook Modal */}
      {isNewNotebookOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Créer un nouveau carnet de recherche
              </h3>
              <button
                onClick={() => setIsNewNotebookOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotebook} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Titre du carnet
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="ex: Stratégie Énergétique 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Description (optionnel)
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Objectif de ce carnet, thèmes abordés..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewNotebookOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-xs transition-colors"
                >
                  Créer le carnet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Integration Code Modal */}
      {isIntegrationCodeOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Code className="w-5 h-5 text-indigo-600" />
                Comment intégrer ce plugin dans votre application
              </h3>
              <button
                onClick={() => setIsIntegrationCodeOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                Ce module a été conçu pour être 100% modulaire et intégrable dans n'importe quelle application React (Next.js, Vite, Remix, etc.).
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Exemple d'utilisation React :</span>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1.5 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-3 py-1.5 rounded-lg transition-colors border border-indigo-200"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? "Copié !" : "Copier le code"}
                  </button>
                </div>
                <pre className="bg-slate-900 text-slate-200 p-4 rounded-xl text-xs font-mono overflow-x-auto leading-relaxed">
                  {integrationCodeSnippet}
                </pre>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-indigo-900 space-y-2">
                <h4 className="font-semibold flex items-center gap-1.5 text-xs uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-indigo-600" /> Props du composant <code className="font-mono text-indigo-700">KnowledgeStudioPlugin</code>
                </h4>
                <ul className="list-disc list-inside text-xs space-y-1 text-indigo-800">
                  <li><code className="font-mono text-indigo-900">mode</code>: <code className="font-mono text-indigo-900">'embedded'</code> (par défaut) ou <code className="font-mono text-indigo-900">'modal'</code>.</li>
                  <li><code className="font-mono text-indigo-900">isOpen</code>: boolean (si mode modal).</li>
                  <li><code className="font-mono text-indigo-900">onClose</code>: fonction appelée à la fermeture de la modale.</li>
                  <li><code className="font-mono text-indigo-900">defaultNotebookId</code>: string pour ouvrir un carnet spécifique.</li>
                  <li><code className="font-mono text-indigo-900">onDataChange</code>: callback recevant la liste mise à jour des carnets.</li>
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setIsIntegrationCodeOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-xs transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeStudioPlugin;
