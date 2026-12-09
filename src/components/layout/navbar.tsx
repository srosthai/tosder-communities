"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Bookmark, Compass, Home, Menu, Plus, UserRound } from "lucide-react";
import { UserMenu } from "@/components/layout/user-menu";
import { Wordmark } from "@/components/brand/tosder-mark";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { GlobalSearch, GlobalSearchButton } from "@/components/search/global-search";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const links = [
  { href: "/explore", label: "Explore", match: ["/explore", "/destinations"] },
  { href: "/templates", label: "Templates", match: ["/templates"] },
  { href: "/leaderboard", label: "Community", match: ["/leaderboard", "/creators"] },
];

function isLinkActive(pathname: string, match: string[]) {
  return match.some((href) => pathname === href || pathname.startsWith(`${href}/`));
}

function NavLink({ href, label, match }: { href: string; label: string; match: string[] }) {
  const pathname = usePathname();
  const active = isLinkActive(pathname, match);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-foreground/70 hover:bg-lime hover:text-forest",
      )}
    >
      {label}
    </Link>
  );
}

export function SiteNavbar({ signedIn, initialSavedCount = 0, initialTripCount = 0 }: { signedIn: boolean; initialSavedCount?: number; initialTripCount?: number }) {
  const [open, setOpen] = useState(false);
  const [savedCount, setSavedCount] = useState(initialSavedCount);
  const [tripCount, setTripCount] = useState(initialTripCount);
  const pathname = usePathname();
  const hasMobileActionBar =
    /^\/templates\/[^/]+(?:\/edit)?\/?$/.test(pathname) ||
    /^\/my-trips\/[^/]+\/?$/.test(pathname);

  useEffect(() => {
    if (!signedIn) return;
    let currentRequest = 0;
    let active = true;
    const refreshCount = async () => {
      const request = ++currentRequest;
      try {
        const response = await fetch("/api/saved-template-count", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json() as { count?: unknown; tripCount?: unknown };
        if (active && request === currentRequest) {
          if (typeof data.count === "number") setSavedCount(data.count);
          if (typeof data.tripCount === "number") setTripCount(data.tripCount);
        }
      } catch {
        // Keep the last known count if the network is unavailable.
      }
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refreshCount();
    };
    window.addEventListener("tosder:saved-templates-changed", refreshCount);
    window.addEventListener("tosder:trips-changed", refreshCount);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      window.removeEventListener("tosder:saved-templates-changed", refreshCount);
      window.removeEventListener("tosder:trips-changed", refreshCount);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [signedIn]);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="relative mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-3 rounded-full border border-border/90 bg-card px-3 shadow-[0_18px_45px_-34px_rgba(24,37,29,.55)] sm:px-4 lg:bg-card/92 lg:backdrop-blur-xl">
        <Link
          href="/"
          className="shrink-0 rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
          aria-label="TosDer home"
        >
          <Wordmark priority height={38} adaptive />
        </Link>

        <nav
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 rounded-full bg-muted p-1 lg:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-1.5 lg:flex">
          <ThemeSwitcher />
          <GlobalSearch />

          {signedIn ? (
            <>
              <Link
                href="/my-trips?tab=saved"
                aria-label={`Saved templates: ${savedCount}`}
                title={`${savedCount} saved ${savedCount === 1 ? "template" : "templates"}`}
                className="relative flex size-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
              >
                <Bookmark className="size-[18px]" />
                {savedCount > 0 && <span aria-hidden className="absolute right-0 top-0 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold leading-none text-lime">{savedCount > 99 ? "99+" : savedCount}</span>}
              </Link>
              <Link
                href="/templates/create"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-lime px-4 text-sm font-semibold text-forest transition-colors hover:bg-lime-deep"
              >
                <Plus className="size-4" />
                Create
              </Link>
              <UserMenu savedCount={savedCount} tripCount={tripCount} />
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Join TosDer
                <ArrowUpRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open menu"
                className="size-10 rounded-full text-foreground hover:bg-muted lg:hidden"
              >
                <Menu className="size-5" />
              </Button>
            }
          />
          <SheetContent
            side="right"
            className="w-[min(92vw,400px)] border-l-0 bg-card p-0"
          >
            <SheetHeader className="border-b border-border px-5 py-5">
              <SheetTitle className="text-left">
                <Wordmark height={36} adaptive />
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-6">
              <nav className="flex flex-col gap-1.5 py-5" aria-label="Mobile navigation">
                {links.map((link, index) => {
                  const active = isLinkActive(pathname, link.match);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-14 items-center justify-between rounded-2xl px-4 font-heading text-lg font-semibold uppercase tracking-[-0.03em] transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      <span>{link.label}</span>
                      <span
                        className={cn(
                          "font-heading text-[0.65rem] tracking-[0.14em]",
                          active
                            ? "text-primary-foreground/70"
                            : "text-foreground/70",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </Link>
                  );
                })}
                {signedIn && (
                  <>
                    <Link
                      href="/my-trips"
                      onClick={() => setOpen(false)}
                      className="flex h-14 items-center justify-between rounded-2xl px-4 font-heading text-lg font-semibold uppercase tracking-[-0.03em] text-foreground transition-colors hover:bg-muted"
                    >
                      My trips
                      <span className="font-heading text-[0.65rem] tracking-[0.14em] text-foreground/70">
                        04
                      </span>
                    </Link>
                    <Link
                      href="/my-trips?tab=saved"
                      onClick={() => setOpen(false)}
                      className="flex h-14 items-center justify-between rounded-2xl px-4 font-heading text-lg font-semibold uppercase tracking-[-0.03em] text-foreground transition-colors hover:bg-muted"
                    >
                      Saved
                      <span className="flex items-center gap-2 text-sm" aria-label={`${savedCount} saved templates`}>
                        {savedCount > 0 && <span className="rounded-full bg-forest px-2 py-1 text-xs font-semibold text-lime">{savedCount > 99 ? "99+" : savedCount}</span>}
                        <Bookmark className="size-4 text-foreground/70" />
                      </span>
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="flex h-14 items-center justify-between rounded-2xl px-4 font-heading text-lg font-semibold uppercase tracking-[-0.03em] text-foreground transition-colors hover:bg-muted"
                    >
                      Dashboard
                      <span className="font-heading text-[0.65rem] tracking-[0.14em] text-foreground/70">
                        05
                      </span>
                    </Link>
                  </>
                )}
              </nav>

              <div className="mt-2 flex flex-col gap-2.5">
                <GlobalSearchButton onClick={() => setOpen(false)} />
                {signedIn ? (
                  <>
                    <Link
                      href="/templates/create"
                      onClick={() => setOpen(false)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                    >
                      <Plus className="size-4" />
                      Create a template
                    </Link>
                    <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3">
                      <div className="flex items-center gap-3">
                        <UserMenu savedCount={savedCount} tripCount={tripCount} />
                        <span className="text-sm text-muted-foreground">Your account</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/sign-up"
                      onClick={() => setOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                    >
                      Join TosDer
                    </Link>
                    <Link
                      href="/sign-in"
                      onClick={() => setOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card text-sm font-semibold text-foreground"
                    >
                      Sign in
                    </Link>
                  </>
                )}
                <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-2">
                  <span className="text-sm font-medium text-foreground">Dark mode</span>
                  <ThemeSwitcher />
                </div>
              </div>

              <div className="mt-auto pt-8">
                <p className="font-khmer text-sm text-foreground/70">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Real places. Real people. Endless adventures.
                </p>
              </div>
            </div>
          </SheetContent>
          {!hasMobileActionBar && <nav
            aria-label="Mobile bottom navigation"
            className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            {[
              { href: "/", label: "Home", icon: Home, active: pathname === "/" },
              { href: "/explore", label: "Explore", icon: Compass, active: isLinkActive(pathname, ["/explore", "/destinations", "/templates"]) },
              { href: "/my-trips", label: "Trips", icon: Bookmark, active: isLinkActive(pathname, ["/my-trips"]) },
            ].map(({ href, label, icon: Icon, active }) => (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium text-muted-foreground",
                  active && "text-forest dark:text-lime",
                )}
              >
                {active && <span aria-hidden className="absolute inset-x-1/4 top-0 h-0.5 rounded-b bg-lime" />}
                <Icon aria-hidden className="size-5" />
                {label}
              </Link>
            ))}
            <SheetTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium text-muted-foreground",
                    isLinkActive(pathname, ["/dashboard", "/leaderboard", "/creators", "/credits"]) && "text-forest dark:text-lime",
                  )}
                >
                  {isLinkActive(pathname, ["/dashboard", "/leaderboard", "/creators", "/credits"]) && (
                    <span aria-hidden className="absolute inset-x-1/4 top-0 h-0.5 rounded-b bg-lime" />
                  )}
                  <UserRound aria-hidden className="size-5" />
                  Account
                </button>
              }
            />
          </nav>}
        </Sheet>
      </div>
    </header>
  );
}
