import Link from "next/link";
import { Sparkles } from "lucide-react";

const footerLinks: { heading: string; links: { label: string; href: string }[] }[] =
  [
    {
      heading: "Product",
      links: [
        { label: "How it works", href: "/#how-it-works" },
        { label: "Features", href: "/#features" },
        { label: "Example output", href: "/#example" },
        { label: "Pricing", href: "/#pricing" },
      ],
    },
    {
      heading: "Resources",
      links: [
        { label: "Use cases", href: "/#use-cases" },
        { label: "FAQ", href: "/#faq" },
        { label: "Dashboard", href: "/dashboard" },
      ],
    },
    {
      heading: "Account",
      links: [
        { label: "Sign up", href: "/signup" },
        { label: "Sign in", href: "/login" },
      ],
    },
  ];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
              </span>
              <span className="text-base font-semibold tracking-tight">
                VisionScript<span className="text-primary"> AI</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              Turn any idea into video-ready content with AI — scripts,
              storyboards, and prompts in minutes.
            </p>
          </div>

          {footerLinks.map((group) => (
            <div key={group.heading} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold">{group.heading}</h3>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} VisionScript AI. All rights reserved.</span>
          <span>Built with Next.js &amp; Tailwind CSS.</span>
        </div>
      </div>
    </footer>
  );
}
