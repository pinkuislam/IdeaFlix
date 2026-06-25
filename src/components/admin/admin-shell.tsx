"use client";

import Link from "next/link";
import { Shield } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  children: React.ReactNode;
  userEmail?: string | null;
}

export function AdminShell({ children, userEmail }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Shield className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-none">
                VisionScript AI
              </p>
              <p className="text-xs text-muted-foreground">Admin panel</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {userEmail ? (
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {userEmail}
              </span>
            ) : null}
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Back to app
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
