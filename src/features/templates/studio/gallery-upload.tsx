"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_BYTES = 5 * 1024 * 1024;
const SUPPORTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function sendPhoto(file: File, onProgress: (percent: number | null) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/media");
    request.timeout = 120_000;
    request.upload.onprogress = (event) => {
      onProgress(event.lengthComputable && event.total > 0
        ? Math.min(100, Math.round((event.loaded / event.total) * 100))
        : null);
    };
    request.onerror = () => reject(new Error("Network error. Check your connection and try again."));
    request.ontimeout = () => reject(new Error("Upload timed out. Check your connection and try again."));
    request.onabort = () => reject(new Error("Upload was cancelled."));
    request.onload = () => {
      let result: { url?: string; error?: string } | null = null;
      try { result = JSON.parse(request.responseText) as { url?: string; error?: string }; } catch { /* Non-JSON error response. */ }
      if (request.status < 200 || request.status >= 300 || !result?.url) {
        reject(new Error(result?.error ?? "Could not upload this photo."));
      } else {
        resolve(result.url);
      }
    };
    const form = new FormData();
    form.append("file", file);
    request.send(form);
  });
}

export function GalleryUpload({ remaining, disabled, onUpload, onPendingChange }: {
  remaining: number;
  disabled: boolean;
  onUpload: (url: string) => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState<{ index: number; total: number; percent: number | null; name: string } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function upload(files: File[]) {
    if (!files.length || pending || disabled) return;
    setError("");
    setMessage("");
    if (files.length > remaining) {
      setError(`Choose at most ${remaining} more ${remaining === 1 ? "photo" : "photos"} for this gallery.`);
      if (input.current) input.current.value = "";
      return;
    }
    const invalid = files.find((file) => !SUPPORTED_TYPES.has(file.type) || file.size === 0 || file.size > MAX_BYTES);
    if (invalid) {
      setError(`“${invalid.name}” must be a JPEG, PNG, or WebP image under 5 MB.`);
      if (input.current) input.current.value = "";
      return;
    }

    setPending(true);
    onPendingChange(true);
    let uploaded = 0;
    try {
      for (const [index, file] of files.entries()) {
        setProgress({ index: index + 1, total: files.length, percent: 0, name: file.name });
        const url = await sendPhoto(file, (percent) => {
          setProgress({ index: index + 1, total: files.length, percent, name: file.name });
        });
        onUpload(url);
        uploaded += 1;
      }
      setMessage(`100% complete · ${uploaded} ${uploaded === 1 ? "photo" : "photos"} uploaded.`);
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message : "Could not upload this photo.";
      setError(`${detail}${uploaded ? ` ${uploaded} ${uploaded === 1 ? "photo was" : "photos were"} added; select the remaining photos to retry.` : " Select the photos to retry."}`);
    } finally {
      setPending(false);
      onPendingChange(false);
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1}
        onChange={(event) => void upload(Array.from(event.target.files ?? []))} />
      <Button type="button" variant="outline" className="h-11" disabled={pending || disabled || remaining <= 0} onClick={() => input.current?.click()}>
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Upload aria-hidden className="size-4" />}
        {pending ? "Uploading…" : "Add gallery photos"}
      </Button>
      <p className="mt-1.5 text-xs text-muted-foreground">Select multiple JPEG, PNG, or WebP images · up to 5 MB each</p>
      {progress && (
        <div className="mt-3 max-w-sm" aria-live="polite">
          <div className="flex items-center justify-between gap-3 text-xs">
            <p className="font-semibold text-foreground">
              {progress.percent === 100 ? "Saving photo…" : "Uploading photos"}
            </p>
            {progress.percent !== null && <span className="font-semibold tabular-nums text-foreground">
              {Math.min(99, Math.floor(((progress.index - 1 + progress.percent / 100) / progress.total) * 100))}%
            </span>}
          </div>
          <progress className="mt-2 h-2 w-full overflow-hidden rounded-full accent-forest"
            aria-label="Overall gallery upload progress"
            max={100} {...(progress.percent === null ? {} : { value: Math.min(99, Math.floor(((progress.index - 1 + progress.percent / 100) / progress.total) * 100)) })} />
          <p className="mt-1 text-xs text-muted-foreground">
            {progress.total - progress.index + 1} {progress.total - progress.index + 1 === 1 ? "photo" : "photos"} remaining · Photo {progress.index} of {progress.total}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{progress.name}</p>
        </div>
      )}
      {message && <p role="status" className="mt-2 text-xs text-foreground">{message}</p>}
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
