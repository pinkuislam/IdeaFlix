import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section id="cta" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 pb-24">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-chart-1 to-chart-3 px-8 py-16 text-center text-primary-foreground sm:px-12">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Ready to turn your next idea into video-ready content?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-primary-foreground/85">
          Join VisionScript AI and generate your first full video plan in minutes —
          scripts, storyboards, and AI prompts included.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/signup"
            className={buttonVariants({
              variant: "secondary",
              size: "lg",
            })}
          >
            Start Creating Free <ArrowRight />
          </Link>
          <Link
            href="/#example"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
            })}
          >
            See Example Output
          </Link>
        </div>
      </div>
    </section>
  );
}
