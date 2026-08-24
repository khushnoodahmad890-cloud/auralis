import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { readStorage, writeStorage } from "../lib/storage";
import type { Song } from "../types/song";

type HistoryContextType = {
  history: Song[];
  addToHistory: (song: Song) => void;
  clearHistory: () => void;
};

const HistoryContext = createContext<HistoryContextType | null>(null);
const HISTORY_KEY = "auralis:listening-history";

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<Song[]>(() =>
    readStorage<Song[]>(HISTORY_KEY, readStorage<Song[]>("history", []))
  );

  const addToHistory = useCallback((song: Song) => {
    setHistory((current) => {
      const updated = [song, ...current.filter((item) => item.id !== song.id)].slice(0, 20);
      writeStorage(HISTORY_KEY, updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem("history");
  }, []);

  return <HistoryContext.Provider value={{ history, addToHistory, clearHistory }}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (!context) throw new Error("useHistory must be used inside HistoryProvider");
  return context;
}
