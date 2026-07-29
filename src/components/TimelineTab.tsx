import React, { useState } from "react";
import { Clock, Sparkles, RefreshCw, Calendar } from "lucide-react";
import { TimelineEvent } from "../types";

interface TimelineTabProps {
  notebookId: string;
  timeline?: TimelineEvent[];
  onGenerate: () => Promise<void>;
}

export const TimelineTab: React.FC<TimelineTabProps> = ({
  timeline,
  onGenerate
}) => {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await onGenerate();
    } finally {
      setLoading(false);
    }
  };

  if (!timeline || timeline.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-xs">
        <Clock className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-slate-900 mb-1">Chronologie des événements (Timeline)</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Extrayez automatiquement une frise chronologique structurée à partir des dates et faits de vos sources.
        </p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-xs inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Extraction en cours..." : "Générer la Chronologie"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-900">Frise Chronologique des Sources</h2>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 p-1 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Régénérer
        </button>
      </div>

      <div className="p-6">
        <div className="relative border-l-2 border-indigo-200 ml-4 space-y-8 py-2">
          {timeline.map((item, idx) => (
            <div key={idx} className="relative pl-6 group">
              {/* Dot */}
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white shadow-xs group-hover:scale-125 transition-transform" />

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {item.date}
                </div>
                <h3 className="font-semibold text-slate-900 text-sm mb-1">{item.event}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
