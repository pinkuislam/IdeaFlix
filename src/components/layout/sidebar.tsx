"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { dashboardNav } from "@/lib/navigation";
import {
  PLAN_DEFINITIONS,
  formatPlanLimit,
  getUpgradeSuggestion,
} from "@/lib/billing/plans";
import type { UsageSummary } from "@/lib/billing/queries";

interface SidebarProps {
  onNavigate?: () => void;
  className?: string;
  usage?: UsageSummary | null;
}

function UsageCard({ usage }: { usage: UsageSummary }) {
  const planLabel = PLAN_DEFINITIONS[usage.plan].label;
  const limitLabel = formatPlanLimit(usage.limit);
  const upgrade = getUpgradeSuggestion(usage.plan);
  const progress = usage.isUnlimited
    ? 0
    : Math.min(100, Math.round((usage.used / usage.limit) * 100));

  return (
    <div className="rounded-lg bg-gradient-to-br from-primary/10 to-accent/30 p-4">
      <p className="text-sm font-medium">{planLabel} plan</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {usage.isUnlimited
          ? `${usage.used} generations this month`
          : `${usage.used} / ${limitLabel} generations this month`}
      </p>
      {!usage.isUnlimited ? (
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-background/60"
          role="progressbar"
          aria-valuenow={usage.used}
          aria-valuemin={0}
          aria-valuemax={usage.limit}
          aria-label="Monthly generation usage"
        >
          <div
            className={cn(
              "h-full rounded-full transition-all",
              usage.isAtLimit ? "bg-destructive" : "bg-primary",
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}
      {usage.isAtLimit && upgrade ? (
        <p className="mt-2 text-xs font-medium text-destructive">
          Limit reached. Upgrade to {upgrade.label} for {upgrade.limitLabel}{" "}
          generations.
        </p>
      ) : upgrade && !usage.isUnlimited ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Need more? Ask an admin to upgrade to {upgrade.label}.
        </p>
      ) : null}
    </div>
  );
}

export function Sidebar({ onNavigate, className, usage }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        className,
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
        <Link href="/dashboard" className="flex items-center gap-2" onClick={onNavigate}>
          <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            VisionScript<span className="text-primary"> AI</span>
          </span>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
        {dashboardNav.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        {usage ? (
          <UsageCard usage={usage} />
        ) : (
          <div className="rounded-lg bg-gradient-to-br from-primary/10 to-accent/30 p-4">
            <p className="text-sm font-medium">Free plan</p>
            <p className="mt-1 text-xs text-muted-foreground">
              5 AI generations per month.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
