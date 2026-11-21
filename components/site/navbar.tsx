"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bookmark,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  UserRound,
} from "lucide-react";
import { Wordmark, LoomMark } from "@/components/brand/loom-mark";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/create", label: "Create" },
];

function NavLink({
  href,
  label,
  onClick,
  mobile = false,
}: {
  href: string;
  label: string;
  onClick?: () => void;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center text-sm transition-colors",
        mobile
          ? "w-full border-b border-line/70 py-4 text-lg"
          : "h-9 px-1 text-[0.95rem]",
        active ? "text-ink" : "text-stone hover:text-ink",
      )}
    >
      {label}
      {active && (
        <span
          className={cn(
            "absolute bg-gold",
            mobile ? "bottom-3 left-0 h-px w-8" : "-bottom-1 left-1 right-1 h-px",
          )}
        />
      )}
    </Link>
  );
}

export function SiteNavbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-sand/88 backdrop-blur-md supports-[backdrop-filter]:bg-sand/78">
      <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="TosDer home"
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        >
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open account menu"
                className="flex size-10 items-center justify-center rounded-full outline-none transition focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <Avatar className="size-9 border border-line">
                  <AvatarImage src={user.avatar} alt="" />
                  <AvatarFallback>{user.name.slice(0, 1)}</AvatarFallback>
                </Avatar>
                <ChevronDown className="ml-1 hidden size-3.5 text-stone sm:block" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56 p-1.5">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2.5 py-2">
                    <span className="block text-sm font-medium text-ink">
                      {user.name}
                    </span>
                    <span className="block text-xs text-stone">{user.email}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2.5 px-2.5 py-2"
                  render={<Link href="/profile" />}
                >
                  <UserRound className="size-4" />
                  Your profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2.5 px-2.5 py-2"
                  render={<Link href="/profile?tab=saved" />}
                >
                  <Bookmark className="size-4" />
                  Saved routes
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2.5 px-2.5 py-2"
                  render={<Link href="/create" />}
                >
                  <Plus className="size-4" />
                  New template
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2.5 px-2.5 py-2 text-stone"
                  onClick={() => {
                    logout();
                    router.push("/");
                  }}
                >
                  <LogOut className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="ghost"
              className="hidden h-10 rounded-full px-4 text-ink hover:bg-sand-deep sm:inline-flex"
              render={<Link href="/login" />}
            >
              Log in
            </Button>
          )}

          <Button
            className="hidden h-10 rounded-full bg-gold px-4 font-semibold text-ink shadow-gold hover:bg-gold-dark md:inline-flex"
            render={<Link href="/create" />}
          >
            <Plus className="size-4" />
            Share a trip
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                  className="size-10 rounded-full md:hidden"
                >
                  <Menu className="size-5" />
                </Button>
              }
            />
            <SheetContent side="right" className="w-[min(88vw,360px)] p-0">
              <SheetHeader className="border-b border-line px-6 py-5">
                <SheetTitle className="text-left">
                  <Wordmark />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col px-6">
                <nav aria-label="Mobile" className="flex flex-col">
                  <NavLink
                    href="/"
                    label="Home"
                    mobile
                    onClick={() => setOpen(false)}
                  />
                  {navLinks.map((link) => (
                    <NavLink
                      key={link.href}
                      {...link}
                      mobile
                      onClick={() => setOpen(false)}
                    />
                  ))}
                  <NavLink
                    href="/profile"
                    label="Profile"
                    mobile
                    onClick={() => setOpen(false)}
                  />
                </nav>
                <div className="mt-8 flex flex-col gap-3">
                  <Button
                    className="h-11 rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
                    render={<Link href="/create" onClick={() => setOpen(false)} />}
                  >
                    <Plus className="size-4" />
                    Share your trip
                  </Button>
                  {!user && (
                    <Button
                      variant="outline"
                      className="h-11 rounded-full border-line"
                      render={<Link href="/login" onClick={() => setOpen(false)} />}
                    >
                      Log in
                    </Button>
                  )}
                </div>
                <div className="mt-auto flex items-center gap-2 py-6 text-xs text-stone">
                  <LoomMark className="size-4" />
                  Real routes, shared by travelers.
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
