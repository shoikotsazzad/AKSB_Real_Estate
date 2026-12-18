"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PageContent, Photo } from "@/lib/types";
import { Btn, Card, SaveBar, TextArea, TextField, useSaveSection } from "./ui";
import { ImageField } from "./ImageField";

type Tab = "home" | "about" | "projects" | "contact";
const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects page" },
  { id: "contact", label: "Contact page" },
];

/** Friendly labels for the plain text keys used across sections. */
const LABEL: Record<string, string> = {
  eyebrow: "Small label above heading",
  heading: "Heading",
  headline: "Headline",
  text: "Text",
  sub: "Sub-heading",
  button: "Button text",
  primaryCta: "Main button text",
  secondaryCta: "Second button text",
  title: "Title",
  formNote: "Privacy note under the form",
  storyHeading: "Story heading",
  leadershipHeading: "Leadership heading",
  leadershipSub: "Leadership sub-heading",
  promisesHeading: "Promises heading",
};
const LONG = new Set(["text", "sub", "formNote", "leadershipSub"]);

/** Renders text fields for every string key of a flat object. */
function TextGroup<T extends object>({ value, onChange, keys }: { value: T; onChange: (v: T) => void; keys: (keyof T & string)[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {keys.map((k) =>
        LONG.has(k) ? (
          <TextArea key={k} className="sm:col-span-2" rows={3} label={LABEL[k] ?? k} value={String(value[k] ?? "")} onChange={(v) => onChange({ ...value, [k]: v })} />
        ) : (
          <TextField key={k} className={k === "headline" || k === "heading" ? "sm:col-span-2" : undefined} label={LABEL[k] ?? k} value={String(value[k] ?? "")}
            onChange={(v) => onChange({ ...value, [k]: v })} required={k === "headline"} />
        ),
      )}
    </div>
  );
}

function StringList({ label, items, onChange, rows = 2, addLabel }: { label: string; items: string[]; onChange: (v: string[]) => void; rows?: number; addLabel: string }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-2">
          <TextArea className="flex-1" rows={rows} label={`${label} ${i + 1}`} value={it} onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))} />
          <Btn variant="ghost" size="sm" className="mt-7" aria-label={`Remove ${label.toLowerCase()} ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
            <Trash2 className="h-4 w-4" aria-hidden />
          </Btn>
        </div>
      ))}
      {items.length < 20 && (
        <Btn variant="secondary" size="sm" onClick={() => onChange([...items, ""])}><Plus className="h-4 w-4" aria-hidden /> {addLabel}</Btn>
      )}
    </fieldset>
  );
}

export function PagesForm({ pages }: { pages: PageContent }) {
  const [v, setV] = useState(pages);
  const [base, setBase] = useState(pages);
  const [tab, setTab] = useState<Tab>("home");
  const [err, setErr] = useState<string>();
  const { save, saving } = useSaveSection<PageContent>("pages");
  const dirty = JSON.stringify(v) !== JSON.stringify(base);
  const set = <K extends keyof PageContent>(k: K, val: PageContent[K]) => setV({ ...v, [k]: val });

  const submit = async () => {
    if (!v.hero.headline.trim()) { setTab("home"); return setErr("The hero headline cannot be empty."); }
    if (!v.about.story.some((p) => p.trim())) { setTab("about"); return setErr("Our Story needs at least one paragraph."); }
    setErr(undefined);
    const saved = await save(v, "Page content saved");
    if (saved) { setV(saved); setBase(saved); }
  };

  const img = (label: string, value: Photo | undefined, onChange: (p?: Photo) => void, hint?: string) => (
    <ImageField label={label} value={value} onChange={onChange} aspect="aspect-[16/10]" hint={hint ?? "Optional. A placeholder is shown until you add one."} />
  );

  return (
    <>
      <div role="tablist" aria-label="Page" className="no-scrollbar mb-4 flex gap-1 overflow-x-auto rounded-full bg-surface p-1 ring-1 ring-line sm:w-fit">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-medium transition ${tab === t.id ? "bg-accent text-white" : "text-muted hover:text-ink"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {err && <p role="alert" className="mb-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">{err}</p>}

      {tab === "home" && (
        <div className="space-y-4">
          <Card title="Opening projects strip" text="Heading above the moving project cards at the top of the home page. The last two words of the headline are shown in green.">
            <TextGroup value={v.hero} onChange={(x) => set("hero", x)} keys={["eyebrow", "headline", "text", "primaryCta", "secondaryCta"]} />
          </Card>
          <Card title="Featured projects"><TextGroup value={v.featured} onChange={(x) => set("featured", x)} keys={["eyebrow", "heading", "text", "button"]} /></Card>
          <Card title="Worked with (partners)"><TextGroup value={v.partners} onChange={(x) => set("partners", x)} keys={["eyebrow", "heading"]} /></Card>
          <Card title="Reviews"><TextGroup value={v.reviews} onChange={(x) => set("reviews", x)} keys={["eyebrow", "heading", "text"]} /></Card>
          <Card title="What makes us different">
            <div className="space-y-6">
              <TextGroup value={v.different} onChange={(x) => set("different", x)} keys={["eyebrow", "heading", "text"]} />
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Highlight cards</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {v.different.cards.map((c, i) => (
                    <div key={i} className="space-y-3 rounded-2xl bg-bg p-3">
                      <TextField label={`Card ${i + 1} big text`} value={c.title} onChange={(title) => set("different", { ...v.different, cards: v.different.cards.map((x, j) => (j === i ? { ...x, title } : x)) })} />
                      <TextField label="Small text" value={c.text} onChange={(text) => set("different", { ...v.different, cards: v.different.cards.map((x, j) => (j === i ? { ...x, text } : x)) })} />
                      <Btn variant="ghost" size="sm" onClick={() => set("different", { ...v.different, cards: v.different.cards.filter((_, j) => j !== i) })}>
                        <Trash2 className="h-4 w-4" aria-hidden /> Remove
                      </Btn>
                    </div>
                  ))}
                </div>
                {v.different.cards.length < 6 && (
                  <Btn variant="secondary" size="sm" className="mt-3" onClick={() => set("different", { ...v.different, cards: [...v.different.cards, { title: "", text: "" }] })}>
                    <Plus className="h-4 w-4" aria-hidden /> Add card
                  </Btn>
                )}
              </fieldset>
              <TextField label={LABEL.promisesHeading} value={v.different.promisesHeading} onChange={(promisesHeading) => set("different", { ...v.different, promisesHeading })} />
              <StringList label="Promise" addLabel="Add promise" rows={1} items={v.different.promises} onChange={(promises) => set("different", { ...v.different, promises })} />
            </div>
          </Card>
          <div className="grid gap-4 xl:grid-cols-2">
            {(["care", "quality"] as const).map((k) => (
              <Card key={k} title={k === "care" ? "Care after handover block" : "Uncompromising quality block"}>
                <div className="space-y-4">
                  <TextGroup value={v.blocks[k]} onChange={(x) => set("blocks", { ...v.blocks, [k]: x })} keys={["title", "text"]} />
                  {img("Image", v.blocks[k].image, (image) => set("blocks", { ...v.blocks, [k]: { ...v.blocks[k], image } }))}
                </div>
              </Card>
            ))}
          </div>
          <Card title="Project locations map"><TextGroup value={v.locations} onChange={(x) => set("locations", x)} keys={["eyebrow", "heading", "text"]} /></Card>
          <Card title="Call-to-action box"><TextGroup value={v.contactCta} onChange={(x) => set("contactCta", x)} keys={["heading", "text", "button"]} /></Card>
        </div>
      )}

      {tab === "about" && (
        <div className="space-y-4">
          <Card title="Top of page">
            <TextGroup value={v.about} onChange={(x) => set("about", x)} keys={["heading", "sub", "primaryCta", "secondaryCta"]} />
          </Card>
          <Card title="Our story">
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="space-y-4">
                <TextField label={LABEL.storyHeading} value={v.about.storyHeading} onChange={(storyHeading) => set("about", { ...v.about, storyHeading })} />
                <StringList label="Paragraph" addLabel="Add paragraph" rows={5} items={v.about.story} onChange={(story) => set("about", { ...v.about, story })} />
              </div>
              {img("Story image", v.about.image, (image) => set("about", { ...v.about, image }))}
            </div>
          </Card>
          <Card title="Leadership section" text="Edit the people themselves under Leadership.">
            <TextGroup value={v.about} onChange={(x) => set("about", x)} keys={["leadershipHeading", "leadershipSub"]} />
          </Card>
        </div>
      )}

      {tab === "projects" && (
        <Card title="Projects page header"><TextGroup value={v.projectsPage} onChange={(x) => set("projectsPage", x)} keys={["eyebrow", "heading", "text"]} /></Card>
      )}

      {tab === "contact" && (
        <Card title="Contact page" text="Address, phone and hours are under Contact details.">
          <TextGroup value={v.contactPage} onChange={(x) => set("contactPage", x)} keys={["heading", "text", "formNote"]} />
        </Card>
      )}

      <SaveBar dirty={dirty} saving={saving} onSave={submit} onReset={() => setV(base)} />
    </>
  );
}
