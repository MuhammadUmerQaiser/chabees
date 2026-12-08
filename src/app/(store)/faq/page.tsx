import type { Metadata } from "next";
import { faqs } from "@/data/content";
import { jsonLd } from "@/lib/utils";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Payments by bank transfer, delivery times, made-to-measure sizing, exchanges and care — answered.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const structured = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structured) }}
      />
      <PageHeader eyebrow="Help" title="Questions, answered" />
      <div className="container-page max-w-3xl py-14">
        <Accordion>
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} title={f.q} defaultOpen={i === 0}>
              <p>{f.a}</p>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-14 flex flex-col items-center gap-4 bg-bone p-10 text-center">
          <p className="font-display text-3xl">Still have a question?</p>
          <ButtonLink href="/contact">Contact us</ButtonLink>
        </div>
      </div>
    </>
  );
}
