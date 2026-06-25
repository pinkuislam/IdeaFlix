"use client";

import { Menu, Search, Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/auth/logout-button";

interface TopbarProps {
  onMenuClick?: () => void;
  userEmail?: string | null;
}

function initialsFor(email?: string | null) {
  if (!email) return "U";
  return email.slice(0, 2).toUpperCase();
}

export function Topbar({ onMenuClick, userEmail }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open sidebar"
        onClick={onMenuClick}
      >
        <Menu />
      </Button>

      <div className="relative hidden max-w-md flex-1 sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search projects, scripts..."
          className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell />
        </Button>

        <div className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-2">
          <span
            className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground"
            aria-hidden
          >
            {initialsFor(userEmail)}
          </span>
          {userEmail ? (
            <span
              className="hidden max-w-[14rem] truncate text-sm font-medium text-foreground sm:block"
              title={userEmail}
            >
              {userEmail}
            </span>
          ) : null}
        </div>

        <LogoutButton />
      </div>
    </header>
  );
}
