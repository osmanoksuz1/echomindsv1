import { create } from 'zustand';
import { Level, Sentence } from '../data/sentences';

export interface WordResult {
  word: string;
  confidence: number;
  isCorrect: boolean;
}

export interface LessonProgress {
  sentenceId: string;
  completed: boolean;
  score: number;
  attempts: number;
  wordResults?: WordResult[];
}

interface AppState {
  currentLevel: Level;
  currentSentence: Sentence | null;
  lessonProgress: Record<string, LessonProgress>;
  isRecording: boolean;
  isPlaying: boolean;
  transcription: string;
  score: number;
  
  // Actions
  setCurrentLevel: (level: Level) => void;
  setCurrentSentence: (sentence: Sentence | null) => void;
  setIsRecording: (isRecording: boolean) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setTranscription: (text: string) => void;
  updateLessonProgress: (sentenceId: string, progress: Partial<LessonProgress>) => void;
  setScore: (score: number) => void;
  resetLesson: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentLevel: 'A1',
  currentSentence: null,
  lessonProgress: {},
  isRecording: false,
  isPlaying: false,
  transcription: '',
  score: 0,

  setCurrentLevel: (level) => set({ currentLevel: level }),
  setCurrentSentence: (sentence) => set({ currentSentence: sentence }),
  setIsRecording: (isRecording) => set({ isRecording }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setTranscription: (text) => set({ transcription: text }),
  setScore: (score) => set({ score }),
  
  updateLessonProgress: (sentenceId, progress) =>
    set((state) => ({
      lessonProgress: {
        ...state.lessonProgress,
        [sentenceId]: {
          ...state.lessonProgress[sentenceId],
          sentenceId,
          ...progress,
        },
      },
    })),
    
  resetLesson: () =>
    set({
      transcription: '',
      score: 0,
      isRecording: false,
      isPlaying: false,
    }),
}));
