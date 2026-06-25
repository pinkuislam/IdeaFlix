import { LandingHero } from "@/components/marketing/landing-hero";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { FeaturesSection } from "@/components/marketing/features-section";
import { ExampleOutputSection } from "@/components/marketing/example-output-section";
import { UseCasesSection } from "@/components/marketing/use-cases-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { CtaSection } from "@/components/marketing/cta-section";

export default function LandingPage() {
  return (
    <>
      <LandingHero />
      <HowItWorksSection />
      <FeaturesSection />
      <ExampleOutputSection />
      <UseCasesSection />
      <PricingSection />
      <FaqSection />
      <CtaSection />
    </>
  );
}
