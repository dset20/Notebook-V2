import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Quote, HelpCircle } from "lucide-react";
import { ChatMessage, Source } from "../types";

interface ChatTabProps {
  notebookId: string;
  chatHistory: ChatMessage[];
  sources: Source[];
  onSendMessage: (message: string) => Promise<void>;
}

export const ChatTab: React.FC<ChatTabProps> = ({
  notebookId,
  chatHistory,
  sources,
  onSendMessage
}) => {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const msg = input;
    setInput("");
    setLoading(true);
    try {
      await onSendMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const presetQuestions = [
    "Quels sont les points clés de ce carnet ?",
    "Résume les conclusions principales en 3 puces.",
    "Quelles sont les recommandations pratiques à retenir ?"
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 flex flex-col h-[650px] shadow-xs">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-900">Chat avec vos sources</h2>
        </div>
        <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full font-medium">
          {sources.length} source(s) connectée(s)
        </span>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.role === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                msg.role === "user"
                  ? "bg-slate-900 text-white"
                  : "bg-indigo-600 text-white"
              }`}
            >
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-slate-900 text-white rounded-tr-xs"
                  : "bg-slate-100 text-slate-900 rounded-tl-xs border border-slate-200/60"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                    <Quote className="w-3 h-3 text-indigo-600" /> Sources :
                  </span>
                  {msg.citations.map((cite, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] bg-white text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-md font-medium shadow-2xs"
                    >
                      {cite}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-100 rounded-2xl rounded-tl-xs px-4 py-3 border border-slate-200/60 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
              <span className="text-sm text-slate-600">Recherche dans vos sources...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested chips */}
      {sources.length > 0 && chatHistory.length <= 2 && (
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50 flex flex-wrap gap-2">
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-600" /> Suggestions :
          </span>
          {presetQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => onSendMessage(q)}
              className="text-xs bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 px-2.5 py-1 rounded-lg transition-colors shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white rounded-b-xl flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={sources.length === 0 ? "Ajoutez d'abord une source pour poser des questions..." : "Posez une question sur vos sources..."}
          disabled={sources.length === 0 || loading}
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm disabled:bg-slate-50 disabled:text-slate-400"
        />
        <button
          type="submit"
          disabled={sources.length === 0 || loading || !input.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-xs disabled:opacity-50 flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          Envoyer
        </button>
      </form>
    </div>
  );
};
