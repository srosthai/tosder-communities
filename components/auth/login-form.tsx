"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { LoomMark } from "@/components/brand/loom-mark";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.05l3.01-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

export function LoginForm() {
  const { user, login, loginWithGoogle, logout } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [stage, setStage] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setInterval(() => {
      setResendIn((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  const sendCode = () => {
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setStage("otp");
    setResendIn(30);
    toast("Demo code ready.", {
      description: "Use 123456. No email is actually sent.",
    });
  };

  const verify = () => {
    if (otp !== "123456") {
      setOtpError("That code does not match. Use 123456 in this demo.");
      return;
    }
    setOtpError("");
    login(email.trim());
    toast(mode === "login" ? "Welcome back." : "Your account is ready.", {
      description: "Signed in as Dara Lim, demo creator.",
    });
    router.push("/");
  };

  const switchMode = () => {
    setMode((current) => (current === "login" ? "register" : "login"));
    setStage("email");
    setOtp("");
    setOtpError("");
    setError("");
  };

  if (user) {
    return (
      <div className="w-full max-w-[430px] rounded-2xl border border-line bg-white p-7 shadow-soft sm:p-8">
        <div className="flex items-center gap-3">
          <div className="relative size-12 overflow-hidden rounded-full border border-line">
            <Image src={user.avatar} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div>
            <p className="text-xs text-stone">Signed in as</p>
            <p className="text-sm font-semibold text-ink">{user.name}</p>
          </div>
          <span className="ml-auto flex size-7 items-center justify-center rounded-full bg-teal-soft text-teal">
            <Check className="size-4" />
          </span>
        </div>
        <h1 className="mt-6 font-display text-[2rem] leading-tight text-ink">
          You are already in.
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone">
          Your saved routes and profile are ready. Continue planning, or log out
          to test the sign-in flow again.
        </p>
        <div className="mt-6 space-y-2.5">
          <Button
            className="h-11 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
            render={<Link href="/explore" />}
          >
            Explore routes
            <ArrowRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            className="h-11 w-full rounded-full border-line"
            render={<Link href="/profile" />}
          >
            Go to profile
          </Button>
          <Button
            variant="ghost"
            className="h-10 w-full rounded-full text-xs text-stone hover:text-ink"
            onClick={() => {
              logout();
              toast("Logged out.");
            }}
          >
            Log out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[430px] rounded-2xl border border-line bg-white p-7 shadow-soft sm:p-8">
      <div className="flex items-center gap-2.5">
        <LoomMark className="size-7" />
        <p className="font-khmer text-sm text-teal">សួស្តី</p>
      </div>

      {stage === "email" ? (
        <>
          <h1 className="mt-5 font-display text-[2.1rem] leading-[1.08] text-ink">
            {mode === "login" ? "Welcome back." : "Make a place for your routes."}
          </h1>
          <p className="mt-2 text-sm leading-6 text-stone">
            {mode === "login"
              ? "Sign in to save routes, follow creators, and keep your own atlas."
              : "Create a demo account to save routes and share the trips you know."}
          </p>

          <Button
            variant="outline"
            className="mt-6 h-11 w-full gap-2 rounded-full border-line bg-white text-sm font-medium text-ink hover:bg-sand/60"
            onClick={() => {
              loginWithGoogle();
              toast("Signed in with the demo Google account.", {
                description: "No real Google account is connected.",
              });
              router.push("/");
            }}
          >
            <GoogleMark />
            Continue with Google
          </Button>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[0.68rem] text-stone">or continue with email</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div>
            <Label htmlFor="email" className="mb-2 block text-xs font-medium text-ink">
              Email address
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") sendCode();
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "email-error" : undefined}
                className="h-11 border-line bg-sand/30 pl-10"
              />
            </div>
            {error && (
              <p id="email-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          <Button
            className="mt-4 h-11 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
            onClick={sendCode}
          >
            Send OTP
            <ArrowRight className="size-4" />
          </Button>

          <p className="mt-5 text-center text-xs text-stone">
            {mode === "login" ? "New to TosDer?" : "Already have a route here?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="font-medium text-teal underline decoration-teal/25 underline-offset-4 hover:decoration-teal"
            >
              {mode === "login" ? "Create an account" : "Log in"}
            </button>
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setStage("email");
              setOtp("");
              setOtpError("");
            }}
            className="mt-4 text-xs font-medium text-teal hover:text-teal-deep"
          >
            ← Use a different email
          </button>
          <h1 className="mt-4 font-display text-[2.1rem] leading-[1.08] text-ink">
            Check your inbox.
          </h1>
          <p className="mt-2 text-sm leading-6 text-stone">
            We sent a six-digit code to{" "}
            <span className="font-medium text-ink">{email.trim()}</span>. In this
            demo, use <span className="font-semibold text-ink">123456</span>.
          </p>

          <div className="mt-6">
            <Label htmlFor="otp" className="mb-2 block text-xs font-medium text-ink">
              One-time code
            </Label>
            <Input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                setOtpError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") verify();
              }}
              placeholder="000000"
              aria-invalid={Boolean(otpError)}
              aria-describedby={otpError ? "otp-error" : "otp-note"}
              className="nums h-14 w-full border-line bg-sand/30 text-center text-[1.5rem] tracking-[0.45em]"
            />
            {otpError ? (
              <p id="otp-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {otpError}
              </p>
            ) : (
              <p id="otp-note" className="mt-1.5 text-xs text-stone">
                Demo only. No email is sent and no real account is created.
              </p>
            )}
          </div>

          <Button
            className="mt-4 h-11 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark disabled:opacity-60"
            onClick={verify}
            disabled={otp.length !== 6}
          >
            Verify and continue
            <ArrowRight className="size-4" />
          </Button>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-stone">
            <ShieldCheck className="size-3.5 text-teal" />
            <button
              type="button"
              disabled={resendIn > 0}
              onClick={() => {
                setResendIn(30);
                toast("Demo code re-sent.", {
                  description: "Use 123456.",
                });
              }}
              className="font-medium text-teal disabled:text-stone/60"
            >
              {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
            </button>
          </div>
        </>
      )}

      <p className="mt-6 border-t border-line pt-4 text-center text-[0.66rem] leading-5 text-stone">
        Demo experience. No real account is created. By continuing you agree to
        keep the good routes coming.
      </p>
    </div>
  );
}
