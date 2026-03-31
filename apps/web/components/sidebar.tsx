"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiHome5Fill,
  RiHome5Line,
  RiSearchLine,
  RiSearchFill,
  RiUser3Line,
  RiUser3Fill,
  RiQuillPenLine,
  RiTwitterXLine,
  RiLogoutBoxLine,
} from "@remixicon/react";
import { Button } from "@workspace/ui/components/button";
import { Avatar, AvatarImage, AvatarFallback } from "@workspace/ui/components/avatar";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn } from "@workspace/ui/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: RiHome5Line, activeIcon: RiHome5Fill },
  { href: "/explore", label: "Explore", icon: RiSearchLine, activeIcon: RiSearchFill },
  { href: "/profile/me", label: "Profile", icon: RiUser3Line, activeIcon: RiUser3Fill },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuthStore();

  return (
    <aside className="sticky top-0 flex h-screen w-[68px] flex-col items-center justify-between py-4 xl:w-[240px] xl:items-start xl:px-4">
      <div className="flex flex-col items-center gap-1 xl:items-start">
        <Link
          href="/"
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-accent"
        >
          <RiTwitterXLine className="h-7 w-7" />
        </Link>

        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = isActive ? item.activeIcon : item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-4 rounded-full px-3 py-3 text-lg transition-colors hover:bg-accent xl:pr-6",
                isActive && "font-bold",
              )}
            >
              <Icon className="h-6 w-6" />
              <span className="hidden xl:inline">{item.label}</span>
            </Link>
          );
        })}

        <Button className="mt-4 h-12 w-12 rounded-full text-base font-bold xl:w-full">
          <RiQuillPenLine className="h-6 w-6 xl:hidden" />
          <span className="hidden xl:inline">Post</span>
        </Button>
      </div>

      {isAuthenticated && user && (
        <button
          onClick={logout}
          className="flex items-center gap-3 rounded-full p-3 transition-colors hover:bg-accent xl:w-full"
        >
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{user.displayName[0]}</AvatarFallback>
          </Avatar>
          <div className="hidden flex-1 text-left xl:block">
            <p className="text-sm font-semibold leading-tight">
              {user.displayName}
            </p>
            <p className="text-sm text-muted-foreground">@{user.username}</p>
          </div>
          <RiLogoutBoxLine className="hidden h-5 w-5 text-muted-foreground xl:block" />
        </button>
      )}
    </aside>
  );
}
