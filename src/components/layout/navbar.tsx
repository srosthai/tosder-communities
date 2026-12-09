"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { ArrowUpRight, Award, Bookmark, Camera, ChevronRight, Compass, Home, LayoutDashboard, LogOut, Plus, Route, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";
import { UserMenu } from "@/components/layout/user-menu";
import { Wordmark } from "@/components/brand/tosder-mark";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { GlobalSearch } from "@/components/search/global-search";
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

function ProfileRow({
  href,
  icon: Icon,
  label,
  value,
  onClick,
}: {
  href: string;
  icon: typeof Route;
  label: string;
  value?: string;
  onClick: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} className="flex min-h-12 items-center gap-3 border-b border-border px-3 last:border-b-0">
      <span className="grid size-9 place-items-center rounded-full bg-muted">
        <Icon aria-hidden className="size-4" />
      </span>
      <span className="flex-1 text-sm font-semibold">{label}</span>
      {value ? <span className="text-xs font-medium text-muted-foreground">{value}</span> : null}
      <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
    </Link>
  );
}

function DockIcon({
  icon: Icon,
  active,
}: {
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <span
      className={cn(
        "grid size-7 place-items-center rounded-full",
        active && "bg-lime text-forest",
      )}
    >
      <Icon aria-hidden strokeWidth={1} className="size-[18px]" />
    </span>
  );
}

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
  const { user } = useUser();
  const { signOut } = useClerk();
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
    <>
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background lg:border-0 lg:bg-transparent lg:px-3 lg:pt-4">
      <div className="relative mx-auto flex h-14 w-full max-w-[1320px] items-center justify-between gap-3 px-4 lg:h-16 lg:rounded-full lg:border lg:border-border/90 lg:bg-card/92 lg:px-4 lg:shadow-[0_18px_45px_-34px_rgba(24,37,29,.55)] lg:backdrop-blur-xl">
        <Link
          href="/"
          className="shrink-0 rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
          aria-label="TosDer home"
        >
          <Wordmark priority height={32} className="lg:hidden" adaptive />
          <Wordmark priority height={38} className="hidden lg:inline-flex" adaptive />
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

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeSwitcher variant="icon" />
          {signedIn ? (
            <UserMenu compact savedCount={savedCount} tripCount={tripCount} />
          ) : (
            <Link
              href="/sign-in"
              aria-label="Sign in"
              className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground shadow-sm"
            >
              <UserRound aria-hidden className="size-4" />
            </Link>
          )}
        </div>

      </div>
    </header>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="max-h-[88vh] gap-0 overflow-hidden rounded-t-[1.6rem] border-0 bg-background p-0 pb-[env(safe-area-inset-bottom)]"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Profile</SheetTitle>
            </SheetHeader>
            <div className="overflow-y-auto px-4 pb-6 pt-3">
              <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-border" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your space</p>
                  <p className="mt-1 font-heading text-2xl font-bold tracking-[-0.04em]">Profile</p>
                </div>
                <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full border border-border bg-card" aria-label="Close profile">
                  <span aria-hidden className="text-lg leading-none">×</span>
                </button>
              </div>

              {signedIn ? (
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                  <Avatar className="size-12 border border-border">
                    <AvatarImage src={user?.imageUrl} alt="" />
                    <AvatarFallback className="bg-lime font-bold text-forest">{initials(user?.fullName || user?.firstName || "TosDer traveler")}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-base font-semibold">{user?.fullName || user?.firstName || "TosDer traveler"}</p>
                    <p className="truncate text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-card p-4">
                  <p className="font-heading text-base font-semibold">Sign in to save routes</p>
                  <p className="mt-1 text-sm text-muted-foreground">Trips, saves, and your creator space stay with your account.</p>
                  <div className="mt-3 flex gap-2">
                    <Link href="/sign-in" onClick={() => setOpen(false)} className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-forest text-sm font-semibold text-cream">Sign in</Link>
                    <Link href="/sign-up" onClick={() => setOpen(false)} className="inline-flex h-10 flex-1 items-center justify-center rounded-full border border-border text-sm font-semibold">Join</Link>
                  </div>
                </div>
              )}

              {signedIn && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link href="/my-trips" onClick={() => setOpen(false)} className="rounded-2xl bg-muted px-3 py-3">
                    <strong className="block font-heading text-xl">{tripCount}</strong>
                    <span className="text-xs text-muted-foreground">Trips</span>
                  </Link>
                  <Link href="/my-trips?tab=saved" onClick={() => setOpen(false)} className="rounded-2xl bg-muted px-3 py-3">
                    <strong className="block font-heading text-xl">{savedCount}</strong>
                    <span className="text-xs text-muted-foreground">Saved</span>
                  </Link>
                </div>
              )}

              <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
                <ProfileRow href="/templates" icon={Route} label="Templates" onClick={() => setOpen(false)} />
                <ProfileRow href="/leaderboard" icon={Award} label="Community" onClick={() => setOpen(false)} />
                <ProfileRow href="/my-trips?tab=saved" icon={Bookmark} label="Saved routes" value={signedIn ? String(savedCount) : undefined} onClick={() => setOpen(false)} />
                {signedIn && <ProfileRow href="/dashboard" icon={LayoutDashboard} label="Creator dashboard" onClick={() => setOpen(false)} />}
                <ProfileRow href="/credits" icon={Camera} label="Photo credits" onClick={() => setOpen(false)} />
              </div>

              <div className="mt-3 flex min-h-12 items-center gap-3 rounded-2xl border border-border bg-card px-3">
                <span className="grid size-9 place-items-center rounded-full bg-muted"><UserRound aria-hidden className="size-4" /></span>
                <span className="flex-1 text-sm font-semibold">Dark mode</span>
                <ThemeSwitcher />
              </div>

              {signedIn ? (
                <button
                  type="button"
                  onClick={() => signOut({ redirectUrl: "/" })}
                  className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border text-sm font-semibold text-foreground"
                >
                  <LogOut aria-hidden className="size-4" />
                  Sign out
                </button>
              ) : null}
              {user?.publicMetadata?.role === "admin" && (
                <Link href="/admin" onClick={() => setOpen(false)} className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold text-muted-foreground">
                  Admin portal
                </Link>
              )}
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
                <DockIcon icon={Icon} active={active} />
                {label}
              </Link>
            ))}
            <SheetTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium text-muted-foreground",
                    (open || isLinkActive(pathname, ["/dashboard", "/leaderboard", "/creators", "/credits"])) && "text-forest dark:text-lime",
                  )}
                >
                  {(open || isLinkActive(pathname, ["/dashboard", "/leaderboard", "/creators", "/credits"])) && (
                    <span aria-hidden className="absolute inset-x-1/4 top-0 h-0.5 rounded-b bg-lime" />
                  )}
                  <DockIcon
                    icon={UserRound}
                    active={open || isLinkActive(pathname, ["/dashboard", "/leaderboard", "/creators", "/credits"])}
                  />
                  Profile
                </button>
              }
            />
          </nav>}
        </Sheet>
    </>
  );
}
