"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ExternalLink, Loader2, MoreHorizontal, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AdminTemplateActions({
  id,
  title,
  slug,
  status,
  official = false,
}: {
  id: string;
  title: string;
  slug: string;
  status: "published" | "draft";
  official?: boolean;
}) {
  const router = useRouter();
  const [moderateOpen, setModerateOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();

  const update = (nextStatus: "draft" | "published") => {
    startTransition(async () => {
      const response = await fetch(`/api/admin/templates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          reason: nextStatus === "draft" ? reason.trim() : undefined,
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        toast.error(data?.error ?? "Could not moderate this template.");
        return;
      }
      toast.success(nextStatus === "draft" ? "Template unpublished." : "Template restored.");
      setModerateOpen(false);
      setReason("");
      router.refresh();
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" className="size-8 rounded-lg" aria-label={`Moderate ${title}`}>
              <MoreHorizontal className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-48 p-1">
          {official && <DropdownMenuItem className="gap-2 px-2 py-2 text-xs" render={<Link href={`/admin/templates/${slug}/edit`} />}>Edit official template</DropdownMenuItem>}
          {status === "published" && (
            <DropdownMenuItem className="gap-2 px-2 py-2 text-xs" render={<Link href={`/templates/${slug}`} target="_blank" />}>
              <ExternalLink className="size-3.5" />
              View public route
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          {status === "published" ? (
            <DropdownMenuItem className="gap-2 px-2 py-2 text-xs text-destructive" onClick={() => setModerateOpen(true)}>
              <Undo2 className="size-3.5" />
              Unpublish with reason
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem className="gap-2 px-2 py-2 text-xs" onClick={() => setModerateOpen(true)}>
              <Undo2 className="size-3.5" />
              Restore to public
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={moderateOpen} onOpenChange={setModerateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {status === "published" ? `Unpublish “${title}”?` : `Restore “${title}”?`}
            </DialogTitle>
            <DialogDescription>
              {status === "published"
                ? "The route disappears from public discovery. Existing personal copies are preserved. A moderation reason is required."
                : "The route becomes visible in public discovery again if the creator has not changed its status."}
            </DialogDescription>
          </DialogHeader>
          {status === "published" && (
            <Textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Why is this route being removed from public discovery?"
              aria-label="Moderation reason"
              className="min-h-24 border-border text-sm"
            />
          )}
          <DialogFooter>
            <Button variant="outline" className="h-9 rounded-lg border-border" onClick={() => setModerateOpen(false)}>
              Cancel
            </Button>
            <Button
              className="h-9 rounded-lg bg-primary font-semibold text-primary-foreground hover:opacity-90"
              onClick={() => update(status === "published" ? "draft" : "published")}
              disabled={pending || (status === "published" && !reason.trim())}
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              {status === "published" ? "Unpublish" : "Restore"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
