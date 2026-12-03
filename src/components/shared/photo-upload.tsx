"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PhotoUpload({ onUpload, label = "Upload photo", disabled = false, onPendingChange }: {
  onUpload: (url: string) => void;
  label?: string;
  disabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose an image under 5 MB.");
      return;
    }
    setPending(true);
    onPendingChange?.(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/media", { method: "POST", body: form });
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error ?? "Could not upload photo.");
      onUpload(result.url);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not upload photo.");
    } finally {
      setPending(false);
      onPendingChange?.(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={(event) => void upload(event.target.files?.[0])} />
      <Button type="button" variant="outline" className="h-11" disabled={pending || disabled} onClick={() => input.current?.click()}>
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Upload aria-hidden className="size-4" />}
        {pending ? "Uploading…" : label}
      </Button>
      <p className="mt-1.5 text-xs text-muted-foreground">JPEG, PNG, or WebP · up to 5 MB</p>
      {error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
