import React, { useState } from "react";
import { BookOpen, Award, CheckCircle2, HelpCircle, Sparkles, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { StudyGuide } from "../types";

interface StudyGuideTabProps {
  notebookId: string;
  studyGuide?: StudyGuide;
  onGenerate: () => Promise<void>;
}

export const StudyGuideTab: React.FC<StudyGuideTabProps> = ({
  studyGuide,
  onGenerate
}) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"summary" | "flashcards" | "quiz" | "faq">("summary");
  
  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  // Flashcards state
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await onGenerate();
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (qIndex: number, optIndex: number) => {
    if (showResults) return;
    setSelectedAnswers({ ...selectedAnswers, [qIndex]: optIndex });
  };

  const toggleCard = (idx: number) => {
    setFlippedCards({ ...flippedCards, [idx]: !flippedCards[idx] });
  };

  if (!studyGuide) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-xs">
        <BookOpen className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-slate-900 mb-1">Guide d'étude & Quiz interactif</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Générez instantanément un résumé exécutif, des flashcards de mémorisation et un quiz interactif basés sur vos sources.
        </p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-xs inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Génération en cours..." : "Générer le Guide d'Étude"}
        </button>
      </div>
    );
  }

  const correctCount = studyGuide.quiz ? studyGuide.quiz.filter((q, idx) => selectedAnswers[idx] === q.correctAnswer).length : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header with Sub-tabs */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-900">Guide d'Étude & Révisions</h2>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-200/60 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("summary")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "summary" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Résumé
          </button>
          <button
            onClick={() => setActiveTab("flashcards")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "flashcards" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Flashcards ({studyGuide.flashcards?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("quiz")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "quiz" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Quiz ({studyGuide.quiz?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("faq")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "faq" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            FAQ
          </button>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 p-1 hover:bg-indigo-50 rounded-lg transition-colors"
          title="Régénérer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Régénérer
        </button>
      </div>

      <div className="p-6">
        {/* Summary Tab */}
        {activeTab === "summary" && (
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Synthèse exécutive
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-slate-700 leading-relaxed text-sm whitespace-pre-wrap">
              {studyGuide.summary}
            </div>
          </div>
        )}

        {/* Flashcards Tab */}
        {activeTab === "flashcards" && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500">Cliquez sur une carte pour révéler la réponse.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {studyGuide.flashcards?.map((card, idx) => {
                const isFlipped = flippedCards[idx];
                return (
                  <div
                    key={idx}
                    onClick={() => toggleCard(idx)}
                    className={`h-48 rounded-2xl border p-5 cursor-pointer transition-all flex flex-col justify-between shadow-xs ${
                      isFlipped
                        ? "bg-indigo-900 text-white border-indigo-900"
                        : "bg-white text-slate-900 border-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs opacity-70 font-semibold uppercase tracking-wider">
                      <span>Carte {idx + 1}</span>
                      <span>{isFlipped ? "Réponse" : "Question"}</span>
                    </div>
                    <div className="my-auto text-center font-medium text-sm">
                      {isFlipped ? card.answer : card.question}
                    </div>
                    <div className="text-center text-[11px] opacity-60">
                      Cliquez pour retourner
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quiz Tab */}
        {activeTab === "quiz" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Quiz d'évaluation</h3>
              {showResults && (
                <div className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> Score : {correctCount} / {studyGuide.quiz?.length}
                </div>
              )}
            </div>

            <div className="space-y-6">
              {studyGuide.quiz?.map((q, qIdx) => {
                const isAnswered = selectedAnswers[qIdx] !== undefined;
                const isCorrect = selectedAnswers[qIdx] === q.correctAnswer;
                return (
                  <div key={qIdx} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
                    <p className="font-semibold text-slate-900 text-sm">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedAnswers[qIdx] === optIdx;
                        let btnStyle = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                        if (showResults) {
                          if (optIdx === q.correctAnswer) {
                            btnStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold";
                          } else if (isSelected) {
                            btnStyle = "bg-red-50 border-red-300 text-red-800";
                          }
                        } else if (isSelected) {
                          btnStyle = "bg-indigo-50 border-indigo-400 text-indigo-700 font-medium";
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectAnswer(qIdx, optIdx)}
                            className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {showResults && optIdx === q.correctAnswer && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {showResults && (
                      <div className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200 mt-2">
                        <span className="font-semibold text-slate-900">Explication : </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              {!showResults ? (
                <button
                  onClick={() => setShowResults(true)}
                  disabled={Object.keys(selectedAnswers).length === 0}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-xs transition-colors disabled:opacity-50"
                >
                  Valider mes réponses
                </button>
              ) : (
                <button
                  onClick={() => {
                    setShowResults(false);
                    setSelectedAnswers({});
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-xs transition-colors"
                >
                  Recommencer le quiz
                </button>
              )}
            </div>
          </div>
        )}

        {/* FAQ Tab */}
        {activeTab === "faq" && (
          <div className="space-y-3">
            {studyGuide.faq?.map((item, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600" />
                  {item.question}
                </h4>
                <p className="text-xs text-slate-600 pl-6 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
