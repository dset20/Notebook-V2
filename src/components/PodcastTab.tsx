import React, { useState, useEffect } from "react";
import { Headphones, Play, Pause, Sparkles, RefreshCw, Volume2, Radio, Settings } from "lucide-react";
import { PodcastScript } from "../types";

interface PodcastTabProps {
  notebookId: string;
  podcastScript?: PodcastScript;
  onGenerate: () => Promise<void>;
}

export const PodcastTab: React.FC<PodcastTabProps> = ({
  podcastScript,
  onGenerate
}) => {
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);

  // Voice & Speed customization states
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [alexandreVoiceUri, setAlexandreVoiceUri] = useState<string>("");
  const [sophieVoiceUri, setSophieVoiceUri] = useState<string>("");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  useEffect(() => {
    const updateVoices = () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        const frVoices = availableVoices.filter(v => v.lang.startsWith("fr") || v.lang.startsWith("en"));
        if (frVoices.length > 0 && !alexandreVoiceUri) {
          setAlexandreVoiceUri(frVoices[0].voiceURI);
        }
        if (frVoices.length > 1 && !sophieVoiceUri) {
          setSophieVoiceUri(frVoices[1].voiceURI);
        } else if (frVoices.length > 0 && !sophieVoiceUri) {
          setSophieVoiceUri(frVoices[0].voiceURI);
        }
      }
    };

    updateVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await onGenerate();
    } finally {
      setLoading(false);
    }
  };

  const togglePlayback = () => {
    if (!podcastScript || !podcastScript.dialogue) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speakDialogue(currentLine);
    }
  };

  const speakDialogue = (index: number) => {
    if (!podcastScript || index >= podcastScript.dialogue.length) {
      setIsPlaying(false);
      setCurrentLine(0);
      return;
    }

    setCurrentLine(index);
    const line = podcastScript.dialogue[index];
    const textToSpeak = `${line.speaker} dit : ${line.text}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "fr-FR";
    utterance.rate = playbackRate;

    if (voices.length > 0) {
      const targetUri = line.speaker === "Alexandre" ? alexandreVoiceUri : sophieVoiceUri;
      const selectedVoice = voices.find(v => v.voiceURI === targetUri);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    utterance.onend = () => {
      if (index + 1 < podcastScript.dialogue.length) {
        speakDialogue(index + 1);
      } else {
        setIsPlaying(false);
        setCurrentLine(0);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  if (!podcastScript) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-xs">
        <Headphones className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-slate-900 mb-1">Audio Overview (Podcast IA)</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Générez une discussion audio captivante entre deux animateurs experts (Alexandre et Sophie) qui résument et débattent de vos sources.
        </p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-xs inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Génération du podcast..." : "Générer l'Audio Overview"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Headphones className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-900">Audio Overview - Podcast du Carnet</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`text-xs font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
              showSettings ? "bg-indigo-100 text-indigo-800 border-indigo-200" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-indigo-600" /> Voix & Vitesse
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 p-1 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Régénérer
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-indigo-50/70 border-b border-indigo-100 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn text-xs">
          <div>
            <label className="block font-semibold text-indigo-900 mb-1">Voix d'Alexandre</label>
            <select
              value={alexandreVoiceUri}
              onChange={(e) => setAlexandreVoiceUri(e.target.value)}
              className="w-full bg-white border border-indigo-200 rounded-lg p-2 text-slate-800 outline-none font-medium"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-indigo-900 mb-1">Voix de Sophie</label>
            <select
              value={sophieVoiceUri}
              onChange={(e) => setSophieVoiceUri(e.target.value)}
              className="w-full bg-white border border-indigo-200 rounded-lg p-2 text-slate-800 outline-none font-medium"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-indigo-900 mb-1">
              Vitesse de lecture : <span className="text-indigo-700 font-bold">{playbackRate}x</span>
            </label>
            <div className="flex items-center gap-2 mt-1.5">
              {[0.75, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                <button
                  key={rate}
                  onClick={() => setPlaybackRate(rate)}
                  className={`flex-1 py-1.5 rounded-md font-bold transition-all ${
                    playbackRate === rate
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-white border border-indigo-200 text-indigo-900 hover:bg-indigo-100"
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="p-6 space-y-6">
        {/* Audio Player Banner */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0">
              <Radio className="w-7 h-7 text-indigo-300 animate-pulse" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-indigo-300 font-semibold flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" /> Émission Audio Interactive ({playbackRate}x)
              </span>
              <h3 className="text-lg font-bold">Discussion d'experts : Alexandre & Sophie</h3>
              <p className="text-xs text-slate-300 mt-0.5">Synthèse audio immersive de vos sources</p>
            </div>
          </div>

          <button
            onClick={togglePlayback}
            className="bg-white text-indigo-900 hover:bg-indigo-50 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-md flex items-center gap-2 shrink-0"
          >
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5 text-indigo-600 fill-indigo-600" /> Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5 text-indigo-600 fill-indigo-600" /> Écouter le podcast
              </>
            )}
          </button>
        </div>

        {/* Transcript Dialogue */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Transcription du dialogue</h3>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {podcastScript.dialogue?.map((line, idx) => {
              const isCurrent = isPlaying && currentLine === idx;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border transition-all flex items-start gap-3 ${
                    isCurrent
                      ? "bg-indigo-50/80 border-indigo-300 shadow-xs"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      line.speaker === "Alexandre"
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    {line.speaker[0]}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-800">{line.speaker}</span>
                    <p className="text-sm text-slate-700 mt-0.5 leading-relaxed">{line.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PodcastTab;
