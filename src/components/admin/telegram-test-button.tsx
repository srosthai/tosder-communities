"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";

export function TelegramTestButton({
  configured,
}: {
  configured: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);

  async function sendTest() {
    setPending(true);
    setMessage("");
    setOk(null);
    try {
      const response = await fetch("/api/admin/telegram/test", { method: "POST" });
      const body = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        setOk(false);
        setMessage(body?.error || "Could not send the test notification.");
        return;
      }
      setOk(true);
      setMessage("Test notification sent. Check Telegram.");
    } catch {
      setOk(false);
      setMessage("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => void sendTest()}
        disabled={pending}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-lime px-3 text-xs font-semibold text-forest transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
        Send test
      </button>
      <p
        role="status"
        className={ok === false ? "max-w-56 text-[0.68rem] leading-4 text-destructive" : ok ? "max-w-56 text-[0.68rem] leading-4 text-success" : "max-w-56 text-[0.68rem] leading-4 text-muted-foreground"}
      >
        {message
          ? message
          : configured
            ? "Sends a Telegram test."
            : "Telegram is not configured."}
      </p>
    </div>
  );
}
