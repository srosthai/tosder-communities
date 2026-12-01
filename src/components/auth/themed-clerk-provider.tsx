"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";
import {
  clerkAppearance,
  clerkAppearanceDark,
} from "@/components/auth/clerk-appearance";

const emptySubscribe = () => () => {};

const localization = {
  signIn: {
    start: {
      title: "Sign in to TosDer",
      subtitle: "Pick up where you left off.",
    },
  },
  signUp: {
    start: {
      title: "Create your TosDer account",
      subtitle: "Start saving routes and sharing the trips you know.",
    },
  },
};

/**
 * Clerk's global appearance follows the resolved theme. ClerkProvider stays at
 * the same level of the tree so auth behavior and redirects are unchanged.
 */
export function ThemedClerkProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = mounted && theme === "dark";

  return (
    <ClerkProvider
      localization={localization}
      appearance={isDark ? clerkAppearanceDark : clerkAppearance}
    >
      {children}
    </ClerkProvider>
  );
}
