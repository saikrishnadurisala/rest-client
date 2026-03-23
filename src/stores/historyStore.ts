import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from '../utils/nanoid';
import type { HistoryEntry, RequestState } from '../types';

const MAX_HISTORY = 100;

interface HistoryStore {
  entries: HistoryEntry[];
  addEntry: (req: RequestState, responseStatus?: number, responseTime?: number) => void;
  removeEntry: (id: string) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    immer((set) => ({
      entries: [],

      addEntry: (req, responseStatus, responseTime) => set((s) => {
        const entry: HistoryEntry = { ...req, id: nanoid(), timestamp: Date.now(), responseStatus, responseTime };
        s.entries.unshift(entry);
        if (s.entries.length > MAX_HISTORY) s.entries = s.entries.slice(0, MAX_HISTORY);
      }),

      removeEntry: (id) => set((s) => {
        s.entries = s.entries.filter((e) => e.id !== id);
      }),

      clearHistory: () => set((s) => { s.entries = []; }),
    })),
    { name: 'rest-client:history' }
  )
);
