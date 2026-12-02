"use client";

import { useSyncExternalStore } from "react";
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
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={
        mounted
          ? isDark
            ? "Switch to light mode"
            : "Switch to dark mode"
          : "Toggle dark mode"
      }
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      disabled={!mounted}
      onClick={() => {
        if (!mounted) return;
        setTheme(isDark ? "light" : "dark");
      }}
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
          "relative z-10 flex size-7 items-center justify-center rounded-full shadow-sm transition-transform duration-200 ease-out",
          isDark
            ? "translate-x-7 bg-lime text-forest"
            : "translate-x-0 bg-background text-forest",
        )}
      >
        {isDark ? (
          <Moon className="size-4" />
        ) : (
          <Sun className="size-4" />
        )}
      </span>
    </button>
  );
}
