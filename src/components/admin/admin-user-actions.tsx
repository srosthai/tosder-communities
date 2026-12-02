"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  ChevronDown,
  Loader2,
  ShieldMinus,
  ShieldPlus,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Action = "suspend" | "reactivate" | "set_role" | "remove_role";

export function AdminUserActions({
  userId,
  name,
  role,
  status,
  isSelf,
}: {
  userId: string;
  name: string;
  role: "member" | "super_admin";
  status: "active" | "suspended";
  isSelf: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();

  const ask = (next: Action) => {
    setAction(next);
    setOpen(true);
  };

  const submit = () => {
    if (!action) return;
    startTransition(async () => {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: reason.trim() || undefined }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        toast.error(data?.error ?? "Could not update this account.");
        return;
      }
      toast.success("Account updated.");
      setOpen(false);
      setAction(null);
      setReason("");
      router.refresh();
    });
  };

  if (isSelf) {
    return <span className="text-[0.68rem] text-muted-foreground">Current account</span>;
  }

  const copy =
    action === "suspend"
      ? { title: `Suspend ${name}?`, description: "They can still browse public content, but cannot create, edit, publish, or engage. The suspension is enforced on the server." }
      : action === "reactivate"
        ? { title: `Reactivate ${name}?`, description: "Their member actions will be available again immediately." }
        : action === "set_role"
          ? { title: `Grant SuperAdmin access to ${name}?`, description: "They will be able to access all admin pages, manage users, and moderate content." }
          : { title: `Remove SuperAdmin access from ${name}?`, description: "They will keep their account but lose access to the admin portal. The last active SuperAdmin cannot be removed." };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              className="h-9 gap-1 rounded-lg border-border px-2.5 text-xs"
              aria-label={`Actions for ${name}`}
            >
              Actions
              <ChevronDown className="size-3" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-48 p-1">
          <DropdownMenuItem className="gap-2 px-2 py-2 text-xs" render={<a href={`/admin/users/${userId}`} />}>
            <UserRound className="size-3.5" />
            View details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {status === "active" ? (
            <DropdownMenuItem
              className="gap-2 px-2 py-2 text-xs text-destructive"
              onClick={() => ask("suspend")}
            >
              <Ban className="size-3.5" />
              Suspend account
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem className="gap-2 px-2 py-2 text-xs" onClick={() => ask("reactivate")}>
              <Check className="size-3.5" />
              Reactivate account
            </DropdownMenuItem>
          )}
          {role === "member" ? (
            <DropdownMenuItem className="gap-2 px-2 py-2 text-xs" onClick={() => ask("set_role")}>
              <ShieldPlus className="size-3.5" />
              Grant SuperAdmin
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className="gap-2 px-2 py-2 text-xs text-destructive"
              onClick={() => ask("remove_role")}
            >
              <ShieldMinus className="size-3.5" />
              Remove SuperAdmin
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.title}</AlertDialogTitle>
            <AlertDialogDescription>{copy.description}</AlertDialogDescription>
          </AlertDialogHeader>
          {action === "suspend" && (
            <div>
              <label htmlFor={`suspend-reason-${userId}`} className="mb-1.5 block text-xs font-medium text-foreground">
                Suspension reason
              </label>
              <Textarea
                id={`suspend-reason-${userId}`}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain the reason for the account suspension."
                className="min-h-20 border-border text-sm"
              />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel className="h-9 rounded-lg">Cancel</AlertDialogCancel>
            <Button
              className="h-9 rounded-lg bg-primary font-semibold text-primary-foreground hover:opacity-90"
              onClick={submit}
              disabled={pending || (action === "suspend" && !reason.trim())}
            >
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Confirm
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
