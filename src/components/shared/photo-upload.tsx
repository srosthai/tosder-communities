"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_BYTES = 5 * 1024 * 1024;
const SUPPORTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type UploadProgress = {
  percent: number | null;
  phase: "uploading" | "saving";
};

function sendPhoto(
  file: File,
  onProgress: (progress: UploadProgress) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/media");
    request.timeout = 120_000;
    request.upload.onprogress = (event) => {
      const percent = event.lengthComputable && event.total > 0
        ? Math.min(100, Math.round((event.loaded / event.total) * 100))
        : null;
      onProgress({
        percent,
        phase: percent === 100 ? "saving" : "uploading",
      });
    };
    request.onerror = () => reject(new Error("Network error. Check your connection and try again."));
    request.ontimeout = () => reject(new Error("Upload timed out. Check your connection and try again."));
    request.onabort = () => reject(new Error("Upload was cancelled."));
    request.onload = () => {
      let result: { url?: string; error?: string } | null = null;
      try {
        result = JSON.parse(request.responseText) as { url?: string; error?: string };
      } catch {
        // The server may return a non-JSON error response.
      }
      if (request.status < 200 || request.status >= 300 || !result?.url) {
        reject(new Error(result?.error ?? "Could not upload photo."));
        return;
      }
      resolve(result.url);
    };
    const form = new FormData();
    form.append("file", file);
    request.send(form);
  });
}

export function PhotoUpload({ onUpload, label = "Upload photo", disabled = false, onPendingChange }: {
  onUpload: (url: string) => void;
  label?: string;
  disabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file || pending || disabled) return;
    setError("");
    setProgress(null);
    if (!SUPPORTED_TYPES.has(file.type) || file.size === 0 || file.size > MAX_BYTES) {
      setError("Choose a JPEG, PNG, or WebP image under 5 MB.");
      if (input.current) input.current.value = "";
      return;
    }
    setPending(true);
    setProgress({ percent: 0, phase: "uploading" });
    onPendingChange?.(true);
    try {
      const url = await sendPhoto(file, setProgress);
      onUpload(url);
      setProgress(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not upload photo.");
      setProgress(null);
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
      {progress && (
        <div className="mt-3 max-w-sm" aria-live="polite">
          <div className="flex items-center justify-between gap-3 text-xs">
            <p className="font-medium text-foreground">
              {progress.phase === "saving" ? "Saving photo…" : "Uploading photo"}
            </p>
            {progress.percent !== null && progress.phase !== "saving" && (
              <span className="font-semibold tabular-nums text-foreground">
                {progress.percent}%
              </span>
            )}
          </div>
          <progress
            className="mt-2 h-2 w-full overflow-hidden rounded-full accent-forest"
            aria-label="Photo upload progress"
            max={100}
            {...(progress.phase === "saving" || progress.percent === null ? {} : { value: progress.percent })}
          />
        </div>
      )}
      {error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
