import Image from "next/image";
import { cn, initials } from "@/lib/utils";

export function CreatorAvatar({
  name,
  avatarUrl,
  sizes = "48px",
  className,
  fallbackClassName,
}: {
  name: string;
  avatarUrl: string | null;
  sizes?: string;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <span
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mist",
        className,
      )}
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <span
          className={cn(
            "font-heading text-sm font-bold tracking-[-0.02em] text-foreground",
            fallbackClassName,
          )}
        >
          {initials(name)}
        </span>
      )}
    </span>
  );
}
