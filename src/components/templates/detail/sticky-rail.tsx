"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The right rail (Route Pass + related templates) is a single sticky unit only
 * when the entire unit fits in the viewport. If it does not fit we leave it in
 * normal document flow, so no sticky card can ever paint over the others.
 */
export function StickyRail({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canStick, setCanStick] = useState(false);

  useEffect(() => {
    const node = railRef.current;
    if (!node) return;

    const desktop = window.matchMedia("(min-width: 1024px)");

    const measure = () => {
      const available = window.innerHeight - 96 - 24;
      setCanStick(desktop.matches && node.scrollHeight <= available);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    desktop.addEventListener("change", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      desktop.removeEventListener("change", measure);
    };
  }, []);

  return (
    <div
      ref={railRef}
      aria-label={label}
      data-can-stick={canStick ? "true" : "false"}
      className={cn(
        "min-w-0 self-start",
        canStick && "lg:sticky lg:top-24",
        className,
      )}
    >
      {children}
    </div>
  );
}
