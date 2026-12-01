"use client";

import { useState } from "react";
import { Check, ChevronDown, Clock3 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn, formatTime } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];

function parse(value: string) {
  const [hour, minute] = (value || "09:00").split(":");
  return {
    hour: HOURS.includes(hour) ? hour : "09",
    minute: MINUTES.includes(minute) ? minute : "00",
  };
}

export function TimePicker({
  value,
  onChange,
  label,
  ariaLabel,
  id,
  size = "default",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  ariaLabel?: string;
  id?: string;
  size?: "sm" | "default";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = parse(value);
  const setHour = (hour: string) => onChange(`${hour}:${current.minute}`);
  const setMinute = (minute: string) => onChange(`${current.hour}:${minute}`);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        id={id}
        aria-label={ariaLabel}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border border-input bg-background px-3.5 text-left text-sm text-foreground outline-none transition-colors hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
          size === "sm" ? "h-9 px-3 text-xs" : "h-11",
          !value && "text-muted-foreground",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <Clock3 className="size-3.5 shrink-0 text-muted-foreground" />
          {value ? formatTime(value) : "Set time"}
        </span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-[17rem] rounded-2xl border border-border p-3.5 shadow-float"
      >
        <p className="text-sm font-semibold text-foreground">{label ?? "Choose a time"}</p>
        <p className="mt-0.5 text-[0.66rem] text-muted-foreground">
          24-hour time · 15-minute steps
        </p>
        <div className="mt-3">
          <p className="mb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Hour
          </p>
          <div className="grid grid-cols-6 gap-1">
            {HOURS.map((hour) => (
              <button
                key={hour}
                type="button"
                aria-pressed={current.hour === hour}
                onClick={() => setHour(hour)}
                className={cn(
                  "flex h-8 items-center justify-center rounded-lg text-xs font-medium transition-colors",
                  current.hour === hour
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {hour}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3">
          <p className="mb-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Minute
          </p>
          <div className="grid grid-cols-4 gap-1">
            {MINUTES.map((minute) => (
              <button
                key={minute}
                type="button"
                aria-pressed={current.minute === minute}
                onClick={() => setMinute(minute)}
                className={cn(
                  "flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors",
                  current.minute === minute
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                :{minute}
                {current.minute === minute && <Check className="size-3" />}
              </button>
            ))}
          </div>
        </div>
        <Button
          type="button"
          className="mt-3 h-9 w-full rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          onClick={() => setOpen(false)}
        >
          Done
        </Button>
      </PopoverContent>
    </Popover>
  );
}
