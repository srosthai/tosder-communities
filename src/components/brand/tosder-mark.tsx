import Image from "next/image";
import { cn } from "@/lib/utils";

export function TosderMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/tosder-mark.png"
      alt=""
      width={512}
      height={510}
      aria-hidden="true"
      className={cn("size-8", className)}
    />
  );
}

export function Wordmark({
  className,
  tone = "dark",
  height = 36,
  priority = false,
  adaptive = false,
}: {
  className?: string;
  tone?: "dark" | "light";
  height?: number;
  priority?: boolean;
  /**
   * Swap the supplied light/dark logo art with the resolved theme instead of
   * using CSS filters. Permanent dark sections keep tone="light".
   */
  adaptive?: boolean;
}) {
  if (adaptive) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image
          src="/brand/tosder-logo-light.png"
          alt="TosDer"
          width={523}
          height={144}
          priority={priority}
          className="w-auto dark:hidden"
          style={{ height: `${height}px` }}
        />
        <Image
          src="/brand/tosder-logo-dark.png"
          alt="TosDer"
          width={570}
          height={144}
          priority={priority}
          className="hidden w-auto dark:block"
          style={{ height: `${height}px` }}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src={
          tone === "light"
            ? "/brand/tosder-logo-dark.png"
            : "/brand/tosder-logo-light.png"
        }
        alt="TosDer"
        width={tone === "light" ? 570 : 523}
        height={144}
        priority={priority}
        className="w-auto"
        style={{ height: `${height}px` }}
      />
    </span>
  );
}
