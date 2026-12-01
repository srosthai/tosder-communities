"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export function SelectField({
  value,
  onValueChange,
  options,
  placeholder = "Select an option",
  id,
  ariaLabel,
  disabled,
  invalid,
  size = "default",
  className,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: "default" | "sm";
  className?: string;
}) {
  const items = Object.fromEntries(options.map((option) => [option.value, option.label]));

  return (
    <Select
      value={value || null}
      onValueChange={(next) => onValueChange(String(next ?? ""))}
      items={items}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid}
        className={cn(
          "w-full rounded-xl border-input bg-background text-foreground transition-colors hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 data-placeholder:text-muted-foreground [&_svg]:text-muted-foreground",
          size === "sm" ? "!h-9 px-3 text-xs" : "!h-11 px-3.5 text-sm",
          invalid && "border-destructive ring-3 ring-destructive/15",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className="max-h-72 rounded-2xl border border-border p-1.5 shadow-float"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="rounded-xl px-3 py-2.5 text-sm"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
