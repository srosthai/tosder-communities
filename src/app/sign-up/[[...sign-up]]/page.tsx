import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ThemedSignUp } from "@/components/auth/themed-auth";

export default function SignUpPage() {
  return (
    <AuthShell>
      <Suspense>
        <ThemedSignUp />
      </Suspense>
    </AuthShell>
  );
}
