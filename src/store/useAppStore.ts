import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BookTopic, GeneratedPrompt } from "@/types";

interface AppState {
  history: string[]; // recent niche searches
  savedTopics: BookTopic[];
  savedPrompts: GeneratedPrompt[];
  addHistory: (niche: string) => void;
  saveTopic: (t: BookTopic) => void;
  removeTopic: (id: string) => void;
  savePrompt: (p: GeneratedPrompt) => void;
  removePrompt: (topicId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      history: [],
      savedTopics: [],
      savedPrompts: [],
      addHistory: (niche) =>
        set((s) => ({ history: [niche, ...s.history.filter((h) => h !== niche)].slice(0, 12) })),
      saveTopic: (t) =>
        set((s) => (s.savedTopics.some((x) => x.id === t.id) ? s : { savedTopics: [t, ...s.savedTopics] })),
      removeTopic: (id) => set((s) => ({ savedTopics: s.savedTopics.filter((x) => x.id !== id) })),
      savePrompt: (p) =>
        set((s) => ({ savedPrompts: [p, ...s.savedPrompts.filter((x) => x.topicId !== p.topicId)].slice(0, 50) })),
      removePrompt: (topicId) => set((s) => ({ savedPrompts: s.savedPrompts.filter((x) => x.topicId !== topicId) })),
    }),
    { name: "abtg-store" }
  )
);
