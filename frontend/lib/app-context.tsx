"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CONNECTORS as INITIAL_CONNECTORS, CURRENT_USER, PILOT_USERS } from "./mockData";
import { Connector, ConnectorStatus, ConversationTurn, FeedbackEntry, PilotUser } from "./types";

type Theme = "dark" | "light";

interface AppContextValue {
  signedIn: boolean;
  hydrated: boolean;
  user: typeof CURRENT_USER | null;
  signIn: () => void;
  signOut: () => void;
  feedback: FeedbackEntry[];
  addFeedback: (entry: Omit<FeedbackEntry, "id" | "timestamp" | "userEmail">) => void;
  connectors: Connector[];
  setConnectorStatus: (id: Connector["id"], status: ConnectorStatus) => void;
  turns: ConversationTurn[];
  addTurn: (turn: ConversationTurn) => void;
  clearTurns: () => void;
  viewAsUser: PilotUser;
  setViewAsEmail: (email: string) => void;
  toasts: { id: string; message: string }[];
  showToast: (message: string) => void;
  theme: Theme;
  toggleTheme: () => void;
  savedTurns: ConversationTurn[];
  isSaved: (turnId: string) => boolean;
  toggleSaved: (turn: ConversationTurn) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const SESSION_KEY = "gkb-brain-session";
const FEEDBACK_KEY = "gkb-brain-feedback";
const TURNS_KEY = "gkb-brain-turns";
const VIEW_AS_KEY = "gkb-brain-view-as";
const THEME_KEY = "gkb-brain-theme";
const SAVED_KEY = "gkb-brain-saved";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [signedIn, setSignedIn] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackEntry[]>([]);
  const [connectors, setConnectors] = useState<Connector[]>(INITIAL_CONNECTORS);
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [viewAsEmail, setViewAsEmailState] = useState(CURRENT_USER.email);
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const [theme, setTheme] = useState<Theme>("dark");
  const [savedTurns, setSavedTurns] = useState<ConversationTurn[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    try {
      // Deliberately effect-based, not a lazy useState initializer: rendering
      // `false` first (matching the server, which has no localStorage) and
      // syncing after mount is what avoids a hydration mismatch here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSignedIn(localStorage.getItem(SESSION_KEY) === "1");
      const rawFeedback = localStorage.getItem(FEEDBACK_KEY);
      if (rawFeedback) setFeedback(JSON.parse(rawFeedback));
      const rawTurns = localStorage.getItem(TURNS_KEY);
      if (rawTurns) setTurns(JSON.parse(rawTurns));
      const rawViewAs = localStorage.getItem(VIEW_AS_KEY);
      if (rawViewAs) setViewAsEmailState(rawViewAs);
      const rawTheme = localStorage.getItem(THEME_KEY);
      if (rawTheme === "light" || rawTheme === "dark") setTheme(rawTheme);
      const rawSaved = localStorage.getItem(SAVED_KEY);
      if (rawSaved) setSavedTurns(JSON.parse(rawSaved));
    } catch {
      // ignore storage access errors (private browsing, etc.)
    }
    setHydrated(true);
  }, []);

  const signIn = useCallback(() => {
    localStorage.setItem(SESSION_KEY, "1");
    setSignedIn(true);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(VIEW_AS_KEY);
    setSignedIn(false);
    setViewAsEmailState(CURRENT_USER.email);
  }, []);

  const addFeedback = useCallback((entry: Omit<FeedbackEntry, "id" | "timestamp" | "userEmail">) => {
    setFeedback((prev) => {
      const next: FeedbackEntry[] = [
        {
          ...entry,
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          userEmail: CURRENT_USER.email,
        },
        ...prev,
      ];
      try {
        localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setConnectorStatus = useCallback((id: Connector["id"], status: ConnectorStatus) => {
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              lastSynced: status === "connected" ? new Date().toISOString() : c.lastSynced,
              errorMessage: status === "error" ? c.errorMessage : undefined,
            }
          : c
      )
    );
  }, []);

  const addTurn = useCallback((turn: ConversationTurn) => {
    setTurns((prev) => {
      const next = [...prev, turn];
      try {
        localStorage.setItem(TURNS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearTurns = useCallback(() => {
    setTurns([]);
    try {
      localStorage.removeItem(TURNS_KEY);
    } catch {
      // ignore
    }
  }, []);

  const setViewAsEmail = useCallback((email: string) => {
    setViewAsEmailState(email);
    try {
      localStorage.setItem(VIEW_AS_KEY, email);
    } catch {
      // ignore
    }
  }, []);

  const showToast = useCallback((message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  }, []);

  const toggleSaved = useCallback((turn: ConversationTurn) => {
    setSavedTurns((prev) => {
      const exists = prev.some((t) => t.id === turn.id);
      const next = exists ? prev.filter((t) => t.id !== turn.id) : [turn, ...prev];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isSaved = useCallback((turnId: string) => savedTurns.some((t) => t.id === turnId), [savedTurns]);

  const viewAsUser = useMemo(
    () => PILOT_USERS.find((u) => u.email === viewAsEmail) ?? PILOT_USERS[0],
    [viewAsEmail]
  );

  const value = useMemo(
    () => ({
      signedIn: hydrated ? signedIn : false,
      hydrated,
      user: signedIn ? CURRENT_USER : null,
      signIn,
      signOut,
      feedback,
      addFeedback,
      connectors,
      setConnectorStatus,
      turns,
      addTurn,
      clearTurns,
      viewAsUser,
      setViewAsEmail,
      toasts,
      showToast,
      theme,
      toggleTheme,
      savedTurns,
      isSaved,
      toggleSaved,
      paletteOpen,
      setPaletteOpen,
    }),
    [
      hydrated,
      signedIn,
      signIn,
      signOut,
      feedback,
      addFeedback,
      connectors,
      setConnectorStatus,
      turns,
      addTurn,
      clearTurns,
      viewAsUser,
      setViewAsEmail,
      toasts,
      showToast,
      theme,
      toggleTheme,
      savedTurns,
      isSaved,
      toggleSaved,
      paletteOpen,
      setPaletteOpen,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
