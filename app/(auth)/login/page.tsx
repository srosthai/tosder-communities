import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Sign in to TosDer to save Cambodia travel routes and share your own.",
};

export default function LoginPage() {
  return <LoginForm />;
}
