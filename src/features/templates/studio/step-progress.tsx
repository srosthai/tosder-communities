"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STUDIO_STEPS, type StudioStep } from "./types";

export function StepProgress({
  step,
  maxStep,
  onStepSelect,
}: {
  step: StudioStep;
  maxStep: StudioStep;
  onStepSelect: (step: StudioStep) => void;
}) {
  const percent = Math.round(((step + 1) / STUDIO_STEPS.length) * 100);

  return (
    <nav
      aria-label="Trip studio steps"
      className="rounded-2xl border border-border bg-card p-3 sm:p-4"
    >
      <div className="sm:hidden">
        <div className="flex items-center justify-between gap-2 text-[0.65rem]">
          <p className="font-semibold text-foreground">
            Step {step + 1} of {STUDIO_STEPS.length}
            <span className="ml-1.5 font-normal text-muted-foreground">
              {STUDIO_STEPS[step].label}
            </span>
          </p>
          <span className="nums text-muted-foreground">{percent}%</span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STUDIO_STEPS.length}
          aria-valuenow={step + 1}
          aria-label={`Step ${step + 1} of ${STUDIO_STEPS.length}`}
        >
          <div
            className="h-full rounded-full bg-lime transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1">
          {STUDIO_STEPS.map((item, index) => {
            const stepIndex = index as StudioStep;
            const current = step === stepIndex;
            const complete = stepIndex < step;
            const reachable = stepIndex <= maxStep;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => reachable && onStepSelect(stepIndex)}
                disabled={!reachable}
                aria-current={current ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${item.label}${
                  complete ? ", completed" : current ? ", current" : ""
                }`}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[0.52rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-35",
                  current
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted/60",
                )}
              >
                <span
                  className={cn(
                    "nums flex size-5 items-center justify-center rounded-full text-[0.55rem] font-bold",
                    current
                      ? "bg-forest text-lime"
                      : complete
                        ? "bg-success/15 text-success"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {complete ? <Check aria-hidden className="size-3" /> : index + 1}
                </span>
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ol className="hidden items-stretch sm:grid sm:grid-cols-4 sm:gap-1">
        {STUDIO_STEPS.map((item, index) => {
          const stepIndex = index as StudioStep;
          const current = step === stepIndex;
          const complete = stepIndex < step;
          const reachable = stepIndex <= maxStep;
          return (
            <li key={item.id} className="relative">
              {index < STUDIO_STEPS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute right-[-0.35rem] top-4 z-0 h-px w-[calc(100%-2rem)] bg-border"
                />
              )}
              <button
                type="button"
                onClick={() => reachable && onStepSelect(stepIndex)}
                disabled={!reachable}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "relative z-10 flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45",
                  current
                    ? "border-lime bg-accent text-accent-foreground"
                    : complete
                      ? "border-transparent bg-transparent text-foreground hover:bg-muted/60"
                      : "border-transparent bg-transparent text-muted-foreground hover:bg-muted/40",
                )}
              >
                <span
                  className={cn(
                    "nums flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    current
                      ? "bg-lime text-forest"
                      : complete
                        ? "bg-success/15 text-success"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {complete ? <Check aria-hidden className="size-4" /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[0.72rem] font-semibold">
                    {item.label}
                  </span>
                  <span className="mt-0.5 hidden truncate text-[0.6rem] text-muted-foreground xl:block">
                    {item.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
