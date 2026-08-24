import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { readStorage, writeStorage } from "../lib/storage";

type SearchContextType = {
  history: string[];
  addSearch: (term: string) => void;
  clearHistory: () => void;
};

const SearchContext = createContext<SearchContextType | null>(null);
const SEARCH_KEY = "auralis:search-history";

export function SearchProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<string[]>(() =>
    readStorage<string[]>(SEARCH_KEY, readStorage<string[]>("searchHistory", []))
  );

  const addSearch = useCallback((term: string) => {
    const normalized = term.trim();
    if (!normalized) return;
    setHistory((current) => {
      const updated = [normalized, ...current.filter((item) => item.toLowerCase() !== normalized.toLowerCase())].slice(0, 8);
      writeStorage(SEARCH_KEY, updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(SEARCH_KEY);
    localStorage.removeItem("searchHistory");
  }, []);

  return <SearchContext.Provider value={{ history, addSearch, clearHistory }}>{children}</SearchContext.Provider>;
}

export function useSearchHistory() {
  const context = useContext(SearchContext);
  if (!context) throw new Error("useSearchHistory must be used inside SearchProvider");
  return context;
}
