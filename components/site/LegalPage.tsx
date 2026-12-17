import { Container, Eyebrow } from "@/components/ui/Container";

export function LegalPage({ title, sections }: { title: string; sections: { heading: string; body: string }[] }) {
  return (
    <section className="pt-10 pb-8 md:pt-16">
      <Container className="max-w-3xl">
        <Eyebrow>Legal</Eyebrow>
        <h1 className="mt-5 font-display text-4xl sm:text-5xl">{title}</h1>
        <div className="mt-10 space-y-8 rounded-[2rem] bg-surface p-6 ring-1 ring-line sm:p-10">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-lg font-semibold">{s.heading}</h2>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
