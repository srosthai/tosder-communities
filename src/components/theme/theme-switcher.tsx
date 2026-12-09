"use client";

import { useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/**
 * One compact Light/Dark switch. The preference is persisted by next-themes
 * under the shared "tosder-theme" storage key across public, member and admin.
 */
export function ThemeSwitcher({
  className,
  variant = "switch",
}: {
  className?: string;
  variant?: "switch" | "icon";
}) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && theme === "dark";
  const transitionRef = useRef<ViewTransition | null>(null);

  function toggleTheme() {
    if (!mounted) return;
    const nextTheme = isDark ? "light" : "dark";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    transitionRef.current?.skipTransition();

    if (reducedMotion || typeof document.startViewTransition !== "function") {
      setTheme(nextTheme);
      return;
    }

    const root = document.documentElement;
    root.classList.add("theme-transition");
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(nextTheme));
    });
    transitionRef.current = transition;
    const cleanup = () => {
      if (transitionRef.current === transition) {
        transitionRef.current = null;
        root.classList.remove("theme-transition");
      }
    };
    void transition.finished.then(cleanup, cleanup);
  }

  const label = mounted
    ? isDark
      ? "Switch to light mode"
      : "Switch to dark mode"
    : "Toggle dark mode";

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        disabled={!mounted}
        onClick={toggleTheme}
        className={cn(
          "grid size-10 place-items-center rounded-full border border-border bg-card text-foreground shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-wait",
          !mounted && "opacity-70",
          className,
        )}
      >
        {isDark ? <Moon aria-hidden className="size-4" /> : <Sun aria-hidden className="size-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      disabled={!mounted}
      onClick={toggleTheme}
      className={cn(
        "group/theme relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border p-1 transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-wait",
        isDark
          ? "border-lime/40 bg-secondary"
          : "border-border bg-muted",
        !mounted && "opacity-70",
        className,
      )}
    >
      <Sun
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-[9px] size-3.5 transition-colors duration-200",
          isDark ? "text-muted-foreground/50" : "text-forest/45",
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-[9px] size-3.5 transition-colors duration-200",
          isDark ? "text-lime/60" : "text-muted-foreground/40",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 flex size-7 items-center justify-center rounded-full shadow-sm transition-[transform,background-color,color] duration-300 ease-out motion-reduce:transition-none",
          isDark
            ? "translate-x-7 bg-lime text-forest"
            : "translate-x-0 bg-background text-forest",
        )}
      >
        <Sun className={cn("absolute size-4 transition-[transform,opacity] duration-300 motion-reduce:transition-none", isDark ? "-rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")} />
        <Moon className={cn("absolute size-4 transition-[transform,opacity] duration-300 motion-reduce:transition-none", isDark ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-50 opacity-0")} />
      </span>
    </button>
  );
}
