"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

type User = {
  name: string;
  email: string;
  avatar: string;
  location: string;
  creatorId: string;
};

type LibraryState = {
  saved: string[];
  liked: string[];
  following: string[];
  used: string[];
};

type AuthValue = {
  user: User | null;
  login: (email: string) => void;
  loginWithGoogle: () => void;
  logout: () => void;
};

type LibraryValue = LibraryState & {
  toggleSaved: (id: string) => void;
  toggleLiked: (id: string) => void;
  toggleFollow: (id: string) => void;
  markUsed: (id: string) => void;
  isSaved: (id: string) => boolean;
  isLiked: (id: string) => boolean;
  isFollowing: (id: string) => boolean;
  isUsed: (id: string) => boolean;
};

const AUTH_KEY = "tosder:auth:v1";
const LIBRARY_KEY = "tosder:library:v1";

const demoUser: User = {
  name: "Dara Lim",
  email: "dara@tosder.app",
  avatar: "/avatars/creator-1.jpg",
  location: "Siem Reap, Cambodia",
  creatorId: "dara-lim",
};

const EMPTY_LIBRARY: LibraryState = {
  saved: [],
  liked: [],
  following: [],
  used: [],
};

const AuthContext = createContext<AuthValue | null>(null);
const LibraryContext = createContext<LibraryValue | null>(null);

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStored(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private mode. The session still works.
  }
}

function normalizeLibrary(value: unknown): LibraryState {
  if (!value || typeof value !== "object") return EMPTY_LIBRARY;
  const candidate = value as Partial<LibraryState>;
  return {
    saved: Array.isArray(candidate.saved) ? candidate.saved : [],
    liked: Array.isArray(candidate.liked) ? candidate.liked : [],
    following: Array.isArray(candidate.following) ? candidate.following : [],
    used: Array.isArray(candidate.used) ? candidate.used : [],
  };
}

let authCache: User | null | undefined;
let libraryCache: LibraryState | undefined;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function getAuthSnapshot(): User | null {
  if (typeof window === "undefined") return null;
  if (authCache === undefined) {
    authCache = readStored<User | null>(AUTH_KEY, null);
  }
  return authCache;
}

function getLibrarySnapshot(): LibraryState {
  if (typeof window === "undefined") return EMPTY_LIBRARY;
  if (libraryCache === undefined) {
    libraryCache = normalizeLibrary(readStored<unknown>(LIBRARY_KEY, null));
  }
  return libraryCache;
}

function getServerAuthSnapshot(): User | null {
  return null;
}

function getServerLibrarySnapshot(): LibraryState {
  return EMPTY_LIBRARY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setUserState(next: User | null) {
  authCache = next;
  if (next) writeStored(AUTH_KEY, next);
  else {
    try {
      window.localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
  }
  emitChange();
}

function setLibraryState(next: LibraryState) {
  libraryCache = next;
  writeStored(LIBRARY_KEY, next);
  emitChange();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === AUTH_KEY) {
      authCache = readStored<User | null>(AUTH_KEY, null);
      emitChange();
    }
    if (event.key === LIBRARY_KEY) {
      libraryCache = normalizeLibrary(readStored<unknown>(LIBRARY_KEY, null));
      emitChange();
    }
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(
    subscribe,
    getAuthSnapshot,
    getServerAuthSnapshot,
  );
  const library = useSyncExternalStore(
    subscribe,
    getLibrarySnapshot,
    getServerLibrarySnapshot,
  );

  const login = useCallback((email: string) => {
    setUserState({ ...demoUser, email });
  }, []);

  const loginWithGoogle = useCallback(() => {
    setUserState(demoUser);
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
  }, []);

  const toggleSaved = useCallback((id: string) => {
    const current = getLibrarySnapshot();
    setLibraryState({
      ...current,
      saved: current.saved.includes(id)
        ? current.saved.filter((item) => item !== id)
        : [...current.saved, id],
    });
  }, []);

  const toggleLiked = useCallback((id: string) => {
    const current = getLibrarySnapshot();
    setLibraryState({
      ...current,
      liked: current.liked.includes(id)
        ? current.liked.filter((item) => item !== id)
        : [...current.liked, id],
    });
  }, []);

  const toggleFollow = useCallback((id: string) => {
    const current = getLibrarySnapshot();
    setLibraryState({
      ...current,
      following: current.following.includes(id)
        ? current.following.filter((item) => item !== id)
        : [...current.following, id],
    });
  }, []);

  const markUsed = useCallback((id: string) => {
    const current = getLibrarySnapshot();
    if (current.used.includes(id)) return;
    setLibraryState({ ...current, used: [...current.used, id] });
  }, []);

  const authValue = useMemo<AuthValue>(
    () => ({ user, login, loginWithGoogle, logout }),
    [login, loginWithGoogle, logout, user],
  );

  const libraryValue = useMemo<LibraryValue>(
    () => ({
      ...library,
      toggleSaved,
      toggleLiked,
      toggleFollow,
      markUsed,
      isSaved: (id) => library.saved.includes(id),
      isLiked: (id) => library.liked.includes(id),
      isFollowing: (id) => library.following.includes(id),
      isUsed: (id) => library.used.includes(id),
    }),
    [
      library,
      markUsed,
      toggleFollow,
      toggleLiked,
      toggleSaved,
    ],
  );

  return (
    <AuthContext.Provider value={authValue}>
      <LibraryContext.Provider value={libraryValue}>
        <TooltipProvider delay={300}>
          {children}
          <Toaster
            theme="light"
            position="top-right"
            toastOptions={{
              classNames: {
                toast:
                  "!rounded-xl !border-line !bg-white !text-ink !shadow-[0_20px_48px_-24px_rgba(28,25,23,.28)]",
                description: "!text-stone",
                actionButton: "!bg-teal !text-white",
              },
            }}
          />
        </TooltipProvider>
      </LibraryContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AppProviders");
  return context;
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) throw new Error("useLibrary must be used inside AppProviders");
  return context;
}
