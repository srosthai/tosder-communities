import { cn } from "@/lib/utils";

export function LoomMark({
  className,
  tone = "color",
}: {
  className?: string;
  tone?: "color" | "gold" | "white";
}) {
  const outer =
    tone === "white" ? "#FFFFFF" : tone === "gold" ? "#C9A227" : "#C9A227";
  const inner =
    tone === "white" ? "rgba(255,255,255,.72)" : tone === "gold" ? "#C9A227" : "#5F8A8B";

  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("size-8", className)}
      fill="none"
    >
      <path
        d="M20 2.75 37.25 20 20 37.25 2.75 20 20 2.75Z"
        stroke={outer}
        strokeWidth="1.4"
      />
      <path
        d="M20 9.75 30.25 20 20 30.25 9.75 20 20 9.75Z"
        stroke={inner}
        strokeWidth="1.2"
      />
      <path
        d="M20 2.75v34.5M2.75 20h34.5"
        stroke={inner}
        strokeOpacity="0.32"
        strokeWidth="0.8"
      />
      <circle cx="20" cy="20" r="1.7" fill={outer} />
    </svg>
  );
}

export function Wordmark({
  className,
  tone = "ink",
}: {
  className?: string;
  tone?: "ink" | "white";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LoomMark className="size-8" tone={tone === "white" ? "white" : "color"} />
      <span
        className={cn(
          "font-display text-[1.55rem] leading-none tracking-[-0.035em]",
          tone === "white" ? "text-white" : "text-ink",
        )}
      >
        TosDer
      </span>
    </span>
  );
}
