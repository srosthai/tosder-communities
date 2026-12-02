"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity,
  ChevronRight,
  LayoutDashboard,
  MapPinned,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Settings,
  Users,
} from "lucide-react";
import { TosderMark } from "@/components/brand/tosder-mark";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn, initials } from "@/lib/utils";
import type { Profile } from "@/db/schema";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/destinations", label: "Destinations", icon: MapPinned },
  { href: "/admin/templates", label: "Travel templates", icon: Route },
  { href: "/admin/activity-logs", label: "Activity logs", icon: Activity },
  { href: "/admin/settings", label: "Website settings", icon: Settings },
];

function NavItem({
  href,
  label,
  icon: Icon,
  collapsed,
  onClick,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  collapsed: boolean;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const active =
    pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
        collapsed && "justify-center px-2",
      )}
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}

function AdminBreadcrumbs() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  return (
    <nav aria-label="Breadcrumbs" className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      <Link href="/admin" className="transition-colors hover:text-foreground">
        Admin
      </Link>
      {parts.slice(1).map((part, index) => (
        <span key={`${part}-${index}`} className="flex min-w-0 items-center gap-1.5">
          <ChevronRight className="size-3.5 shrink-0" />
          <span className="truncate capitalize">{part.replaceAll("-", " ")}</span>
        </span>
      ))}
    </nav>
  );
}

export function AdminShell({ profile, children }: { profile: Profile; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (mobile = false) => (
    <div className={cn("flex h-full flex-col", mobile ? "" : "p-3")}>
      <div className={cn("flex items-center gap-2.5 px-2", collapsed && !mobile && "justify-center px-0")}>
        <TosderMark className="size-8 shrink-0" />
        {(!collapsed || mobile) && (
          <div className="min-w-0">
            <p className="text-[0.95rem] font-bold leading-none tracking-[-0.04em] text-sidebar-foreground">
              TosDer
            </p>
            <p className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              SuperAdmin
            </p>
          </div>
        )}
      </div>

      <nav className="mt-7 flex flex-col gap-1" aria-label="Admin navigation">
        {nav.map((item) => (
          <NavItem
            key={item.href}
            {...item}
            collapsed={collapsed && !mobile}
            onClick={() => mobile && setMobileOpen(false)}
          />
        ))}
      </nav>

      <div className="mt-auto border-t border-sidebar-border pt-3">
        <Link
          href="/"
          className={cn(
            "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
            collapsed && !mobile && "justify-center px-2",
          )}
          title={collapsed ? "Back to website" : undefined}
        >
          <PanelLeftOpen className="size-4 shrink-0" />
          {(!collapsed || mobile) && "Back to website"}
        </Link>
        <div className={cn("mt-2 flex items-center gap-2.5 rounded-lg bg-sidebar-accent px-2.5 py-2.5", collapsed && !mobile && "justify-center px-1")}>
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[0.62rem] font-bold text-primary-foreground">
            {initials(profile.displayName)}
          </span>
          {(!collapsed || mobile) && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-sidebar-foreground">{profile.displayName}</p>
              <p className="truncate text-[0.62rem] text-muted-foreground">{profile.email ?? "SuperAdmin"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-theme min-h-dvh bg-background text-foreground">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
          collapsed ? "w-[76px]" : "w-[260px]",
        )}
      >
        {sidebar()}
      </aside>

      <div className={cn("min-h-dvh transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/92 px-4 backdrop-blur sm:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="size-9 lg:hidden" aria-label="Open admin navigation">
                  <Menu className="size-4" />
                </Button>
              }
            />
            <SheetContent side="left" className="admin-theme w-[min(86vw,320px)] bg-sidebar p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Admin navigation</SheetTitle>
              </SheetHeader>
              {sidebar(true)}
            </SheetContent>
          </Sheet>

          <Button
            variant="ghost"
            size="icon"
            className="hidden size-9 lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </Button>

          <AdminBreadcrumbs />
          <div className="ml-auto flex items-center gap-2">
            <ThemeSwitcher />
            <Link
              href="/"
              className="hidden items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:flex"
            >
              View site
              <ChevronRight className="size-3" />
            </Link>
            <UserMenu admin />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
