"use client";

import Link from "next/link";
import { useClerk, useUser } from "@clerk/nextjs";
import {
  Bookmark,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Plus,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, initials } from "@/lib/utils";

export function UserMenu({
  admin = false,
  compact = false,
  savedCount,
  tripCount,
}: {
  admin?: boolean;
  compact?: boolean;
  savedCount?: number;
  tripCount?: number;
}) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const name = user?.fullName || user?.firstName || "TosDer traveler";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className={cn(
          "flex items-center text-foreground/65 outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/20",
          compact
            ? "size-10 justify-center rounded-full border border-border bg-card p-0 shadow-sm"
            : "h-10 gap-1.5 rounded-full pl-1 pr-2.5",
        )}
      >
        <Avatar className={cn("border border-border", compact ? "size-9" : "size-8")}>
          <AvatarImage src={user?.imageUrl} alt="" />
          <AvatarFallback className="bg-lime text-[0.68rem] font-bold text-forest">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
        {!compact && <ChevronDown className="size-3.5" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={cn("min-w-60", admin && "admin-theme")}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2">
            <span className="block text-sm font-semibold text-foreground">{name}</span>
            <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
              {email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2.5" render={<Link href="/my-trips" />}>
          <MapPinned className="size-4" />
          My trips
          {tripCount !== undefined && <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-foreground" aria-label={`${tripCount} trips`}>{tripCount}</span>}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="gap-2.5"
          render={<Link href="/my-trips?tab=saved" />}
        >
          <Bookmark className="size-4" />
          Saved templates
          {savedCount !== undefined && <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-foreground" aria-label={`${savedCount} saved templates`}>{savedCount}</span>}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="gap-2.5"
          render={<Link href="/dashboard" />}
        >
          <LayoutDashboard className="size-4" />
          Creator dashboard
        </DropdownMenuItem>
        <DropdownMenuItem
          className="gap-2.5"
          render={<Link href="/templates/create" />}
        >
          <Plus className="size-4" />
          Create template
        </DropdownMenuItem>
        {user?.id && (
          <DropdownMenuItem
            className="gap-2.5"
            render={<Link href={`/creators/${user.id}`} />}
          >
            <UserRound className="size-4" />
            Public profile
          </DropdownMenuItem>
        )}
        {user?.publicMetadata?.role === "admin" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2.5" render={<Link href="/admin" />}>
              <ShieldCheck className="size-4" />
              Admin portal
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-2.5 text-muted-foreground"
          onClick={() => signOut({ redirectUrl: "/" })}
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
