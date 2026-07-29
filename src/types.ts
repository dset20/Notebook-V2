export interface Source {
  id: string;
  title: string;
  type: 'text' | 'url' | 'note' | 'file';
  content: string;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  citations?: string[];
  timestamp: string;
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface StudyGuide {
  summary: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  faq: FAQItem[];
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface PodcastScript {
  dialogue: DialogueLine[];
}

export interface TimelineEvent {
  date: string;
  event: string;
  description: string;
}

export interface Notebook {
  id: string;
  title: string;
  description: string;
  sources: Source[];
  notes: Note[];
  chatHistory: ChatMessage[];
  studyGuide?: StudyGuide;
  podcastScript?: PodcastScript;
  timeline?: TimelineEvent[];
  createdAt: string;
}
