import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ThemedSignIn } from "@/components/auth/themed-auth";

export default function SignInPage() {
  return (
    <AuthShell>
      <Suspense>
        <ThemedSignIn />
      </Suspense>
    </AuthShell>
  );
}
