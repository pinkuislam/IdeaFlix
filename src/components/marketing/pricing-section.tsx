import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  PLAN_DEFINITIONS,
  formatPlanLimit,
} from "@/lib/billing/plans";

const plans = [
  {
    key: "free" as const,
    price: "$0",
    period: "forever",
    highlight: false,
    features: [
      "5 AI generations per month",
      "Full video plan outputs",
      "Project workspaces",
      "Copy & export basics",
    ],
    cta: "Start free",
    href: "/signup",
  },
  {
    key: "creator" as const,
    price: "Coming soon",
    period: "per month",
    highlight: true,
    features: [
      "50 AI generations per month",
      "Everything in Free",
      "PDF & DOCX export",
      "Priority generation queue",
    ],
    cta: "Join waitlist",
    href: "/signup",
  },
  {
    key: "agency" as const,
    price: "Coming soon",
    period: "per month",
    highlight: false,
    features: [
      "Unlimited AI generations",
      "Everything in Creator",
      "Team workspaces (planned)",
      "Admin & usage controls",
    ],
    cta: "Contact us",
    href: "/signup",
  },
];

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-y border-border/60 bg-muted/20 py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Pricing
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Simple plans that grow with you
          </h2>
          <p className="mt-4 text-muted-foreground">
            Start free today. Paid tiers are preview only — no checkout or billing
            yet.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const definition = PLAN_DEFINITIONS[plan.key];
            const limitLabel = formatPlanLimit(definition.monthlyLimit);

            return (
              <Card
                key={plan.key}
                className={`relative flex flex-col border-border/80 ${
                  plan.highlight
                    ? "border-primary/40 shadow-lg shadow-primary/5 ring-1 ring-primary/20"
                    : ""
                }`}
              >
                {plan.highlight && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most popular
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle>{definition.label}</CardTitle>
                  <CardDescription>{definition.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    {plan.key === "free" ? (
                      <span className="ml-1 text-sm text-muted-foreground">
                        / {plan.period}
                      </span>
                    ) : (
                      <span className="ml-1 text-sm text-muted-foreground">
                        · {plan.period}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {limitLabel} generations / month
                  </p>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link
                    href={plan.href}
                    className={buttonVariants({
                      variant: plan.highlight ? "default" : "outline",
                      className: "w-full",
                    })}
                  >
                    {plan.cta}
                    {plan.key === "free" && <ArrowRight />}
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
