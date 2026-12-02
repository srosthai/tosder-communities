import {
  CircleDashed,
  CircleSlash2,
  CircleCheck,
  Navigation,
  type LucideIcon,
} from "lucide-react";
import { ACTIVITY_STATUS_LABELS, type ActivityStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyles: Record<ActivityStatus, string> = {
  planned:
    "border-border bg-muted text-muted-foreground",
  on_trip:
    "border-lime-deep/50 bg-lime text-forest",
  completed:
    "border-success/30 bg-success/15 text-success",
  skipped:
    "border-destructive/25 bg-destructive/10 text-destructive",
};

const statusIcons: Record<ActivityStatus, LucideIcon> = {
  planned: CircleDashed,
  on_trip: Navigation,
  completed: CircleCheck,
  skipped: CircleSlash2,
};

/**
 * Read-only status from the viewer's own copied trip. Never rendered for
 * signed-out visitors or creators who have not copied this template.
 */
export function ActivityStatusBadge({
  status,
  className,
  withIcon = true,
}: {
  status: ActivityStatus;
  className?: string;
  withIcon?: boolean;
}) {
  const Icon = statusIcons[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[0.56rem] font-semibold leading-none",
        statusStyles[status],
        className,
      )}
    >
      {withIcon && <Icon className="size-2.5 shrink-0" aria-hidden="true" />}
      {ACTIVITY_STATUS_LABELS[status]}
    </span>
  );
}
