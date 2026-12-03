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
    <section className="rounded-xl border border-border bg-card px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Telegram notices</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {configured
              ? "A message is sent when someone creates an account."
              : "Not configured. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, then restart the server."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void sendTest()}
          disabled={pending}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
          Send test notification
        </button>
      </div>
      {message && (
        <p role="status" className={ok ? "mt-2 text-xs font-medium text-success" : "mt-2 text-xs font-medium text-destructive"}>
          {message}
        </p>
      )}
    </section>
  );
}
