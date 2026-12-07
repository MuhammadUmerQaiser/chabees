import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { policies } from "@/data/content";
import { PageHeader } from "@/components/ui/misc";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const policy = policies.find((p) => p.slug === slug);
  return policy
    ? { title: policy.title, alternates: { canonical: `/policies/${slug}` } }
    : { title: "Not found" };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Policies"
        title={policy.title}
        description={`Last updated ${new Date(policy.updated).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })}`}
      />
      <article className="container-page flex max-w-3xl flex-col gap-10 py-14">
        {policy.sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-3">
            <h2 className="font-display text-3xl">{s.heading}</h2>
            {s.body.map((para) => (
              <p key={para} className="leading-relaxed text-ink-soft">
                {para}
              </p>
            ))}
          </section>
        ))}
      </article>
    </>
  );
}
