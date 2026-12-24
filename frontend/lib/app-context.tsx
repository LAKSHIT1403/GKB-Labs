"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError, messageOf } from "./api";
import type { Bootstrap, Connector, ConversationTurn, SignedInBootstrap } from "./types";

type Theme = "dark" | "light";

interface AppContextValue {
  /** null until the first load finishes. */
  boot: Bootstrap | null;
  bootError: string | null;
  refresh: () => Promise<void>;
  signIn: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** The conversation on the Ask page. History is kept separately on the server. */
  conversation: ConversationTurn[];
  addTurn: (turn: ConversationTurn) => void;
  newConversation: () => void;
  clearHistory: () => Promise<void>;
  sendFeedback: (queryId: string, helpful: boolean, comment?: string) => Promise<boolean>;
  setConnected: (connector: Connector, connected: boolean) => Promise<void>;
  setViewAs: (email: string) => Promise<void>;
  isSaved: (turnId: string) => boolean;
  toggleSaved: (turn: ConversationTurn) => Promise<void>;
  toasts: { id: string; message: string }[];
  showToast: (message: string) => void;
  theme: Theme;
  toggleTheme: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);
const THEME_KEY = "gkb-brain-theme";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const [theme, setTheme] = useState<Theme>("dark");
  const [paletteOpen, setPaletteOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setBoot(await api<Bootstrap>("/api/bootstrap"));
      setBootError(null);
    } catch (error) {
      setBootError(messageOf(error));
    }
  }, []);

  useEffect(() => {
    // Loads from the server after mount, so the first client render matches the server's.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    setTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  }, [refresh]);

  const showToast = useCallback((message: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  /** Runs a change, shows any failure, and reports whether it worked. */
  const attempt = useCallback(
    async (change: () => Promise<unknown>) => {
      try {
        await change();
        return true;
      } catch (error) {
        showToast(messageOf(error));
        if (error instanceof ApiError && error.status === 401) await refresh();
        return false;
      }
    },
    [showToast, refresh]
  );

  const signIn = useCallback(
    async (email: string) => {
      await api("/api/session", "POST", { email });
      setConversation([]);
      await refresh();
    },
    [refresh]
  );

  const signOut = useCallback(async () => {
    if (await attempt(() => api("/api/session", "DELETE"))) {
      setConversation([]);
      await refresh();
    }
  }, [attempt, refresh]);

  const patchBoot = useCallback((change: (b: SignedInBootstrap) => Partial<SignedInBootstrap>) => {
    setBoot((prev) => (prev?.user ? { ...prev, ...change(prev) } : prev));
  }, []);

  const addTurn = useCallback(
    (turn: ConversationTurn) => {
      setConversation((prev) => [...prev, turn]);
      patchBoot((b) => ({ turns: [turn, ...b.turns] }));
    },
    [patchBoot]
  );

  const newConversation = useCallback(() => setConversation([]), []);

  const clearHistory = useCallback(async () => {
    if (await attempt(() => api("/api/history", "DELETE"))) {
      patchBoot(() => ({ turns: [] }));
      setConversation([]);
      showToast("History cleared.");
    }
  }, [attempt, patchBoot, showToast]);

  const sendFeedback = useCallback(
    async (queryId: string, helpful: boolean, comment?: string) => {
      const ok = await attempt(() => api("/api/feedback", "POST", { queryId, helpful, comment }));
      if (ok) await refresh();
      return ok;
    },
    [attempt, refresh]
  );

  const setConnected = useCallback(
    async (connector: Connector, connected: boolean) => {
      const status = connected ? "connected" : "disconnected";
      if (await attempt(() => api(`/api/connectors/${connector.id}`, "PATCH", { status }))) {
        await refresh();
        showToast(connected ? `${connector.name} connected.` : `${connector.name} disconnected. Its documents are now hidden.`);
      }
    },
    [attempt, refresh, showToast]
  );

  const setViewAs = useCallback(
    async (email: string) => {
      if (await attempt(() => api("/api/session", "PATCH", { viewAs: email }))) {
        setConversation([]);
        await refresh();
      }
    },
    [attempt, refresh]
  );

  const savedTurns = boot?.user ? boot.savedTurns : null;
  const isSaved = useCallback((id: string) => !!savedTurns?.some((t) => t.id === id), [savedTurns]);

  const toggleSaved = useCallback(
    async (turn: ConversationTurn) => {
      const saved = isSaved(turn.id);
      if (await attempt(() => api(`/api/saved/${turn.id}`, saved ? "DELETE" : "PUT"))) {
        patchBoot((b) => ({
          savedTurns: saved ? b.savedTurns.filter((t) => t.id !== turn.id) : [turn, ...b.savedTurns],
        }));
        showToast(saved ? "Removed from saved answers." : "Saved. Find it under Saved.");
      }
    },
    [attempt, isSaved, patchBoot, showToast]
  );

  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private browsing: the theme just won't be remembered.
    }
    setTheme(next);
  }, [theme]);

  const value = useMemo(
    () => ({
      boot, bootError, refresh, signIn, signOut, conversation, addTurn, newConversation, clearHistory, sendFeedback,
      setConnected, setViewAs, isSaved, toggleSaved, toasts, showToast, theme, toggleTheme, paletteOpen, setPaletteOpen,
    }),
    [
      boot, bootError, refresh, signIn, signOut, conversation, addTurn, newConversation, clearHistory, sendFeedback,
      setConnected, setViewAs, isSaved, toggleSaved, toasts, showToast, theme, toggleTheme, paletteOpen,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

/** The signed-in user's data. Only use inside <AuthGuard>. */
export function useWorkspace(): SignedInBootstrap {
  const { boot } = useApp();
  if (!boot?.user) throw new Error("useWorkspace must be used inside AuthGuard");
  return boot;
}
