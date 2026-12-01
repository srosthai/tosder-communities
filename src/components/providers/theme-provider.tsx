"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { useEffect, type ComponentProps } from "react";

/**
 * One-time migration from the old Light/Dark/System model. Users who had
 * "system" stored are moved to explicit Light; the inline next-themes script
 * already resolves invalid values to the light token set, so this does not
 * introduce a flash before the effect runs.
 */
function ThemePreferenceMigration() {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (theme === "system") {
      try {
        localStorage.setItem("tosder-theme", "light");
      } catch {
        // Storage can be blocked; next-themes falls back to Light.
      }
      setTheme("light");
    }
  }, [theme, setTheme]);

  // next-themes only removes classes listed in `themes`; the legacy "system"
  // class from an old stored preference is cleaned up once Light is applied.
  useEffect(() => {
    if (theme && theme !== "system") {
      document.documentElement.classList.remove("system");
    }
  }, [theme]);

  return null;
}

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <ThemePreferenceMigration />
      {children}
    </NextThemesProvider>
  );
}
