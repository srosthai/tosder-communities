import Image from "next/image";
import { ActivityIcon } from "@/components/templates/detail/activity-icon";
import type { ActivityType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StopThumbnail({
  coverImageUrl,
  activityType,
  className,
}: {
  coverImageUrl: string | null;
  activityType: ActivityType;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-[10px] border border-border bg-muted",
        className,
      )}
    >
      {coverImageUrl ? (
        <Image
          src={coverImageUrl}
          alt=""
          fill
          sizes="(max-width: 640px) 72px, 96px"
          className="object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-accent text-accent-foreground">
          <ActivityIcon type={activityType} className="size-5" />
        </span>
      )}
    </div>
  );
}
