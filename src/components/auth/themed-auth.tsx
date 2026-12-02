"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { getClerkAppearance } from "@/components/auth/clerk-appearance";

const emptySubscribe = () => () => {};

function useIsDark() {
  const { theme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  return mounted && theme === "dark";
}

export function ThemedSignIn({ admin = false }: { admin?: boolean }) {
  const isDark = useIsDark();
  const appearance = getClerkAppearance(isDark ? "dark" : "light");

  if (admin) {
    return (
      <SignIn
        routing="path"
        path="/admin/sign-in"
        fallbackRedirectUrl="/admin"
        appearance={appearance}
      />
    );
  }

  return <SignIn appearance={appearance} />;
}

export function ThemedSignUp() {
  const isDark = useIsDark();
  return <SignUp appearance={getClerkAppearance(isDark ? "dark" : "light")} />;
}
