import React, { useState } from "react";
import { Plus, FileText, Globe, Trash2, X, BookOpen, Sparkles } from "lucide-react";
import { Source } from "../types";

interface SourceManagerProps {
  sources: Source[];
  onAddSource: (source: { title: string; type: string; content: string }) => Promise<void>;
  onDeleteSource: (sourceId: string) => Promise<void>;
  onViewSource: (source: Source) => void;
}

export const SourceManager: React.FC<SourceManagerProps> = ({
  sources,
  onAddSource,
  onDeleteSource,
  onViewSource
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"text" | "url">("text");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setLoading(true);
    try {
      await onAddSource({ title, type, content });
      setTitle("");
      setContent("");
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  // Quick preset samples for easy testing
  const addPreset = async (presetTitle: string, presetContent: string) => {
    setLoading(true);
    try {
      await onAddSource({ title: presetTitle, type: "text", content: presetContent });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Sources du carnet ({sources.length})
          </h2>
          <p className="text-sm text-slate-500">Documents et notes sur lesquels l'IA s'appuie</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Ajouter une source
        </button>
      </div>

      {sources.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
          <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">Aucune source pour le moment</p>
          <p className="text-xs text-slate-500 mt-1 mb-4">Ajoutez des documents ou utilisez un exemple ci-dessous</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => addPreset("Guide sur l'Énergie Solaire", "L'énergie solaire photovoltaïque convertit la lumière du soleil en électricité grâce à des semi-conducteurs comme le silicium. Le rendement moyen des panneaux résidentiels se situe entre 18% et 22% en 2026.")}
              className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors"
            >
              + Exemple Solaire
            </button>
            <button
              onClick={() => addPreset("Histoire de l'Intelligence Artificielle", "Née lors de la conférence de Dartmouth en 1956, l'intelligence artificielle a traversé plusieurs hivers avant l'explosion du deep learning en 2012 et des modèles génératifs récents.")}
              className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors"
            >
              + Exemple IA
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
          {sources.map((src) => (
            <div
              key={src.id}
              onClick={() => onViewSource(src)}
              className="group relative bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 rounded-xl p-3.5 cursor-pointer transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-white border border-slate-200 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors shrink-0">
                  {src.type === "url" ? <Globe className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-slate-900 truncate">{src.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{src.content}</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSource(src.id);
                }}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-white transition-all shrink-0"
                title="Supprimer la source"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Source Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Ajouter une source au carnet
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Titre de la source
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex: Rapport financier Q3 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Type de source
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setType("text")}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      type === "text"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <FileText className="w-4 h-4" /> Texte / Copier-coller
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("url")}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      type === "url"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Globe className="w-4 h-4" /> Lien Web / Article
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Contenu ou résumé de la source
                </label>
                <textarea
                  required
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Collez le texte du document, l'article ou les notes ici..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-xs transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? "Ajout..." : "Enregistrer la source"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
