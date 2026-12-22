import { Container, Eyebrow } from "@/components/ui/Container";

export function LegalPage({ title, sections }: { title: string; sections: { heading: string; body: string }[] }) {
  return (
    <section className="pt-6 pb-8 md:pt-16">
      <Container className="max-w-3xl">
        <Eyebrow>Legal</Eyebrow>
        <h1 className="mt-4 font-display text-[1.95rem] leading-[1.1] font-bold tracking-[-0.035em] sm:mt-5 sm:text-5xl">{title}</h1>
        <div className="mt-6 space-y-6 bg-surface p-5 ring-1 ring-line sm:mt-10 sm:space-y-8 sm:p-10">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-base font-semibold sm:text-lg">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{s.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
