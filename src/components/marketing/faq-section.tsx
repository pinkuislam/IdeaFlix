const faqs = [
  {
    question: "What does VisionScript AI generate?",
    answer:
      "From a single project brief, you get a coordinated video plan: production scripts with scene timing, visual storyboards, image generation prompts, voiceover narration, and video AI prompts — all aligned to your topic, platform, and tone.",
  },
  {
    question: "Do I need video editing experience?",
    answer:
      "No. VisionScript AI is built for pre-production — planning and asset preparation. You describe your idea; the app structures the creative outputs. You can hand results to any editor or AI tool you already use.",
  },
  {
    question: "Can I regenerate part of a plan?",
    answer:
      "Yes. Each section can be regenerated independently, so you can refine the script without losing your storyboard or prompts.",
  },
  {
    question: "What counts as one generation?",
    answer:
      "Each full video plan generation counts as one use of your monthly quota. Regenerating individual sections may count separately depending on your plan limits.",
  },
  {
    question: "Is the Free plan really free?",
    answer:
      "Yes. The Free plan includes 5 full video plan generations per month with no credit card required. Paid plans are listed for preview only — billing is not enabled yet.",
  },
  {
    question: "Can I export my work?",
    answer:
      "You can copy any section from the workspace. PDF and DOCX export are available in the app for project deliverables.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          FAQ
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Common questions
        </h2>
        <p className="mt-4 text-muted-foreground">
          Everything you need to know before you start creating.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl divide-y divide-border rounded-2xl border border-border/80 bg-card">
        {faqs.map((faq) => (
          <details key={faq.question} className="group px-6 py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-medium transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
