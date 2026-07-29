import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini AI SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// In-memory storage for notebooks (backed by state/memory)
let notebooks: any[] = [
  {
    id: "nb-1",
    title: "Intelligence Artificielle & Avenir du Travail",
    description: "Recherche sur l'impact de l'IA générative sur les métiers et la productivité en entreprise.",
    createdAt: new Date().toISOString(),
    sources: [
      {
        id: "src-1",
        title: "Rapport McKinsey - IA et Productivité 2025",
        type: "text",
        content: "L'intelligence artificielle générative pourrait automatiser jusqu'à 30% des heures de travail actuelles d'ici 2030, tout en créant de nouveaux rôles en ingénierie des prompts, gouvernance éthique et supervision des agents autonomes. La productivité globale des équipes utilisant l'IA augmente de 40% sur les tâches de rédaction et de code.",
        createdAt: new Date().toISOString()
      },
      {
        id: "src-2",
        title: "Article MIT Technology Review - Collaboration Homme-Machine",
        type: "text",
        content: "Les études montrent que les professionnels les plus performants ne sont pas ceux qui remplacent leur travail par l'IA, mais ceux qui adoptent une approche centaure : l'humain supervise la stratégie et la créativité, tandis que l'IA gère la synthèse, la recherche documentaire et le prototypage rapide.",
        createdAt: new Date().toISOString()
      }
    ],
    notes: [
      {
        id: "note-1",
        title: "Idées clés pour la synthèse",
        content: "- Focus sur la formation continue des équipes.\n- Importance de l'éthique et de la gouvernance des données.\n- Le rôle du manager évolue vers un coordinateur d'agents IA.",
        updatedAt: new Date().toISOString()
      }
    ],
    chatHistory: [
      {
        id: "msg-1",
        role: "model",
        content: "Bonjour ! Je suis votre assistant NotebookLM Studio. J'ai analysé vos 2 sources sur l'Intelligence Artificielle et l'avenir du travail. Que souhaitez-vous approfondir ?",
        citations: ["Rapport McKinsey - IA et Productivité 2025"],
        timestamp: new Date().toISOString()
      }
    ],
    studyGuide: {
      summary: "Ce carnet analyse la transformation du travail par l'IA générative, mettant en lumière l'automatisation potentielle de 30% des tâches, l'augmentation de 40% de la productivité, et l'émergence du modèle centaure (collaboration étroite humain-machine).",
      flashcards: [
        { question: "Quel pourcentage d'heures de travail l'IA pourrait-elle automatiser d'ici 2030 ?", answer: "Jusqu'à 30% selon le rapport McKinsey." },
        { question: "Qu'est-ce que l'approche 'centaure' ?", answer: "Une collaboration où l'humain garde la stratégie et la créativité, tandis que l'IA gère la synthèse et le prototypage." }
      ],
      quiz: [
        {
          question: "De combien augmente la productivité sur la rédaction et le code avec l'IA ?",
          options: ["10%", "25%", "40%", "75%"],
          correctAnswer: 2,
          explanation: "Les équipes utilisant l'IA constatent une augmentation de productivité de 40% sur ces tâches."
        }
      ],
      faq: [
        { question: "Quels nouveaux rôles vont émerger ?", answer: "Ingénierie des prompts, gouvernance éthique et supervision d'agents autonomes." }
      ]
    },
    podcastScript: {
      dialogue: [
        { speaker: "Alexandre", text: "Bienvenue dans ce nouvel Audio Overview de NotebookLM. Aujourd'hui, on plonge dans l'impact de l'IA sur le travail. Sophie, qu'est-ce qui t'a le plus marqué dans ces sources ?" },
        { speaker: "Sophie", text: "Salut Alexandre ! Ce qui m'a frappé, c'est le chiffre de McKinsey : 30% des tâches automatisées d'ici 2030, mais surtout le bond de 40% de productivité pour ceux qui adoptent l'approche 'centaure'." },
        { speaker: "Alexandre", text: "Exactement ! Ce n'est pas l'homme contre la machine, mais l'humain augmenté par la machine. Les managers deviennent en quelque sorte des chefs d'orchestre d'intelligences artificielles." }
      ]
    },
    timeline: [
      { date: "2023", event: "Émergence massive des LLM grand public", description: "Démocratisation mondiale des assistants conversationnels." },
      { date: "2025", event: "Études de productivité McKinsey", description: "Mesure d'un gain de 40% sur les tâches de rédaction et de code." },
      { date: "2030 (Prévu)", event: "Transformation structurelle du travail", description: "Automatisation estimée à 30% des heures de travail et nouveaux métiers d'agents." }
    ]
  }
];

// API Routes
app.get("/api/notebooks", (req, res) => {
  res.json(notebooks);
});

app.post("/api/notebooks", (req, res) => {
  const { title, description } = req.body;
  const newNb = {
    id: `nb-${Date.now()}`,
    title: title || "Nouveau Carnet",
    description: description || "",
    createdAt: new Date().toISOString(),
    sources: [],
    notes: [],
    chatHistory: [
      {
        id: `msg-${Date.now()}`,
        role: "model",
        content: `Bienvenue dans votre nouveau carnet "${title || 'Nouveau Carnet'}". Ajoutez des sources (textes, notes, liens) pour commencer à poser vos questions et générer des synthèses.`,
        timestamp: new Date().toISOString()
      }
    ],
    studyGuide: null,
    podcastScript: null,
    timeline: []
  };
  notebooks.unshift(newNb);
  res.json(newNb);
});

app.delete("/api/notebooks/:id", (req, res) => {
  const { id } = req.params;
  notebooks = notebooks.filter(n => n.id !== id);
  res.json({ success: true });
});

// Add Source to Notebook
app.post("/api/notebooks/:id/sources", (req, res) => {
  const { id } = req.params;
  const { title, type, content } = req.body;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  const newSource = {
    id: `src-${Date.now()}`,
    title: title || "Source sans titre",
    type: type || "text",
    content: content || "",
    createdAt: new Date().toISOString()
  };

  nb.sources.push(newSource);
  res.json(newSource);
});

app.delete("/api/notebooks/:id/sources/:sourceId", (req, res) => {
  const { id, sourceId } = req.params;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  nb.sources = nb.sources.filter((s: any) => s.id !== sourceId);
  res.json({ success: true });
});

// Notes CRUD
app.post("/api/notebooks/:id/notes", (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  const newNote = {
    id: `note-${Date.now()}`,
    title: title || "Note rapide",
    content: content || "",
    updatedAt: new Date().toISOString()
  };
  nb.notes.unshift(newNote);
  res.json(newNote);
});

app.delete("/api/notebooks/:id/notes/:noteId", (req, res) => {
  const { id, noteId } = req.params;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  nb.notes = nb.notes.filter((n: any) => n.id !== noteId);
  res.json({ success: true });
});

// Grounded Q&A Chat with Sources
app.post("/api/notebooks/:id/chat", async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  const userMsg = {
    id: `msg-${Date.now()}`,
    role: "user",
    content: message,
    timestamp: new Date().toISOString()
  };
  nb.chatHistory.push(userMsg);

  try {
    const sourcesContext = nb.sources.map((s: any) => `[Source: ${s.title}]\n${s.content}`).join("\n\n");
    const notesContext = nb.notes.map((n: any) => `[Note: ${n.title}]\n${n.content}`).join("\n\n");

    const systemInstruction = `Tu es l'assistant IA de NotebookLM Studio. Tu réponds aux questions de l'utilisateur en te basant STRICTEMENT sur les sources et notes fournies dans ce carnet. 
    Si la réponse ne se trouve pas dans les sources, indique poliment que les sources fournies ne contiennent pas cette information, tout en restant utile.
    Cite toujours précisément les sources utilisées entre crochets (ex: [Titre de la source]).
    Réponds toujours en français de manière claire, structurée et professionnelle.`;

    const prompt = `SOURCES DU CARNET :\n${sourcesContext}\n\nNOTES PERSONNELLES :\n${notesContext}\n\nQUESTION DE L'UTILISATEUR :\n${message}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3
      },
    });

    const replyText = response.text || "Désolé, je n'ai pas pu générer de réponse.";
    
    // Extract citations matching source titles
    const citations: string[] = [];
    nb.sources.forEach((s: any) => {
      if (replyText.includes(s.title) || message.toLowerCase().includes(s.title.toLowerCase())) {
        if (!citations.includes(s.title)) citations.push(s.title);
      }
    });

    const modelMsg = {
      id: `msg-${Date.now() + 1}`,
      role: "model",
      content: replyText,
      citations,
      timestamp: new Date().toISOString()
    };
    nb.chatHistory.push(modelMsg);

    res.json(modelMsg);
  } catch (err: any) {
    console.error("Chat error:", err);
    res.status(500).json({ error: err.message || "Erreur lors de la génération de la réponse" });
  }
});

// Generate Study Guide / Flashcards / Quiz
app.post("/api/notebooks/:id/generate-study-guide", async (req, res) => {
  const { id } = req.params;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  try {
    const sourcesContext = nb.sources.map((s: any) => `[${s.title}]\n${s.content}`).join("\n\n");
    const prompt = `Analyse ces sources et génère un guide d'étude complet au format JSON en français comprenant :
    1. "summary": Un résumé exécutif approfondi.
    2. "flashcards": Une liste de 4 paires (question et answer).
    3. "quiz": Une liste de 3 questions à choix multiples (question, options [4 choix], correctAnswer [index 0-3], explanation).
    4. "faq": Une liste de 3 questions fréquentes (question, answer).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: sourcesContext ? `SOURCES:\n${sourcesContext}\n\n${prompt}` : prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING }
                }
              }
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                }
              }
            },
            faq: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const studyGuide = JSON.parse(response.text || "{}");
    nb.studyGuide = studyGuide;
    res.json(studyGuide);
  } catch (err: any) {
    console.error("Study guide error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Generate Podcast Audio Overview Script
app.post("/api/notebooks/:id/generate-podcast", async (req, res) => {
  const { id } = req.params;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  try {
    const sourcesContext = nb.sources.map((s: any) => `[${s.title}]\n${s.content}`).join("\n\n");
    const prompt = `Génère un script de podcast type "Audio Overview" dynamique et engageant en français entre deux animateurs (Alexandre et Sophie) qui discutent des points clés de ces sources comme dans NotebookLM. Le ton doit être captivant, pédagogique et naturel. Renvoie un JSON avec une liste "dialogue" contenant des objets {speaker: "Alexandre" | "Sophie", text: "..."}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: sourcesContext ? `SOURCES:\n${sourcesContext}\n\n${prompt}` : prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dialogue: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  text: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const podcastScript = JSON.parse(response.text || "{}");
    nb.podcastScript = podcastScript;
    res.json(podcastScript);
  } catch (err: any) {
    console.error("Podcast error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Generate Timeline
app.post("/api/notebooks/:id/generate-timeline", async (req, res) => {
  const { id } = req.params;
  const nb = notebooks.find(n => n.id === id);
  if (!nb) return res.status(404).json({ error: "Carnet non trouvé" });

  try {
    const sourcesContext = nb.sources.map((s: any) => `[${s.title}]\n${s.content}`).join("\n\n");
    const prompt = `Extrais une chronologie (timeline) des événements clés mentionnés dans ces sources. Renvoie un JSON avec une liste "timeline" contenant des objets {date: "...", event: "...", description: "..."}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: sourcesContext ? `SOURCES:\n${sourcesContext}\n\n${prompt}` : prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  event: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    nb.timeline = data.timeline || [];
    res.json(nb.timeline);
  } catch (err: any) {
    console.error("Timeline error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NotebookLM Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
