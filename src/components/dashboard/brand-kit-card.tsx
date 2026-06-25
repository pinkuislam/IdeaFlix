import Link from "next/link";
import { ArrowRight, Palette, Settings2 } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";
import type { BrandKit, Json } from "@/types/database";

interface BrandKitCardProps {
  brandKit: BrandKit | null;
  className?: string;
}

type BrandColor = { name?: string; hex?: string };

function parseColors(colors: Json): BrandColor[] {
  if (!Array.isArray(colors)) return [];
  return colors.filter(
    (item): item is BrandColor =>
      typeof item === "object" &&
      item !== null &&
      !Array.isArray(item) &&
      typeof (item as BrandColor).hex === "string",
  );
}

export function BrandKitCard({ brandKit, className }: BrandKitCardProps) {
  if (!brandKit) {
    return (
      <section className={cn("space-y-4", className)}>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">Brand kit</h2>
          <p className="text-sm text-muted-foreground">
            Keep colors, fonts, and tone consistent across projects.
          </p>
        </div>
        <EmptyState
          compact
          icon={Palette}
          title="No brand kit saved"
          description="Define your brand colors and voice so every script stays on-brand."
          action={
            <Link
              href="/dashboard/settings"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Settings2 />
              Set up brand kit
            </Link>
          }
        />
      </section>
    );
  }

  const colors = parseColors(brandKit.colors).slice(0, 5);

  return (
    <section className={cn("space-y-4", className)}>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">Brand kit</h2>
        <p className="text-sm text-muted-foreground">
          Your saved brand identity for consistent output.
        </p>
      </div>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-chart-2/15 text-primary">
                <Palette className="size-4" />
              </span>
              <div>
                <CardTitle className="text-base">{brandKit.name}</CardTitle>
                {brandKit.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {brandKit.description}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {colors.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <div
                  key={color.hex}
                  className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/40 px-2.5 py-1.5"
                  title={color.name ?? color.hex}
                >
                  <span
                    className="size-4 shrink-0 rounded-full border border-border/60 shadow-sm"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">
                    {color.hex}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {brandKit.tone_guidelines ? (
            <p className="rounded-xl bg-muted/50 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
              {brandKit.tone_guidelines}
            </p>
          ) : null}

          <Link
            href="/dashboard/settings"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "px-0 text-primary hover:bg-transparent hover:text-primary/80",
            })}
          >
            Manage brand kit
            <ArrowRight />
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
