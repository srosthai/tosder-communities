import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminPagination } from "@/db/admin-queries";

export function AdminPageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.035em] text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AdminStatsCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4",
        accent && "bg-primary text-primary-foreground",
      )}
    >
      <p className={cn("text-[0.68rem] font-semibold uppercase tracking-[0.1em]", accent ? "text-primary-foreground" : "text-muted-foreground")}>
        {label}
      </p>
      <p className="nums mt-2 text-2xl font-bold tracking-[-0.04em]">{value}</p>
      {hint && (
        <p className={cn("mt-1 text-[0.68rem]", accent ? "text-primary-foreground" : "text-muted-foreground")}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function StatusBadge({
  value,
}: {
  value: string;
}) {
  const styles: Record<string, string> = {
    published: "border border-success/25 bg-success/15 text-success",
    active: "border border-success/25 bg-success/15 text-success",
    super_admin: "bg-primary text-primary-foreground",
    draft: "bg-secondary text-secondary-foreground",
    suspended: "border border-destructive/25 bg-destructive/15 text-destructive",
    archived: "bg-muted text-muted-foreground",
    member: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-[0.65rem] font-semibold capitalize",
        styles[value] ?? "bg-muted text-muted-foreground",
      )}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}

export function AdminTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function AdminTh({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        "border-b border-border bg-muted/70 px-4 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function AdminTd({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <td className={cn("border-b border-border/70 px-4 py-3 align-middle", className)}>
      {children}
    </td>
  );
}

export function AdminEmpty({ title, description, action, icon }: { title: string; description: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function AdminPagination({
  pagination,
  basePath,
  params,
}: {
  pagination: AdminPagination;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  const href = (page: number) => {
    const search = new URLSearchParams();
    Object.entries({ ...params, page: page > 1 ? String(page) : undefined }).forEach(
      ([key, value]) => {
        if (value) search.set(key, value);
      },
    );
    const query = search.toString();
    return `${basePath}${query ? `?${query}` : ""}`;
  };

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
      <p>
        Page {pagination.page} of {pagination.pageCount} · {pagination.total} records
      </p>
      <div className="flex items-center gap-1.5">
        <Link
          href={href(Math.max(1, pagination.page - 1))}
          aria-disabled={pagination.page <= 1}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 font-medium text-foreground transition-colors hover:bg-muted",
            pagination.page <= 1 && "pointer-events-none opacity-40",
          )}
        >
          <ChevronLeft className="size-3.5" />
          Previous
        </Link>
        <Link
          href={href(Math.min(pagination.pageCount, pagination.page + 1))}
          aria-disabled={pagination.page >= pagination.pageCount}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 font-medium text-foreground transition-colors hover:bg-muted",
            pagination.page >= pagination.pageCount && "pointer-events-none opacity-40",
          )}
        >
          Next
          <ChevronRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
