import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Diamond } from "lucide-react";
import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { DocRow } from "@/components/case/views";
import { AddNote } from "@/components/case/notes";
import { MarkOpened } from "@/components/case/mark-opened";
import { ButtonLink, SectionTitle } from "@/components/ui";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string; id: string }> }) {
  const { locale, slug, id } = await params;
  const ctx = await caseContext(locale, slug);
  const { c, t, base, opened } = ctx;
  const i = c.people.findIndex((p) => p.id === id);
  if (i < 0) notFound();
  const p = c.people[i];
  const next = c.people[(i + 1) % c.people.length];
  const docs = p.docIds.map((d) => c.documents.find((x) => x.id === d)!).filter(Boolean);
  return (
    <FreePage ctx={ctx} kicker="" title="" headerTitle={p.name} backHref={`${base}/suspeitos`}>
      <MarkOpened slug={slug} code={p.code} already={opened.has(p.code)} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="relative aspect-[3/4] self-start overflow-hidden rounded-lg border border-border">
          <Image src={p.photo} alt={`${p.fullName}, ${p.role}`} fill sizes="(min-width:1024px) 380px, 100vw" className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg" />
          <span className="label absolute top-3 left-3 rounded-sm bg-bg/80 px-2 py-1">{t("suspect.card", { a: String(i + 1).padStart(2, "0"), b: String(c.people.length).padStart(2, "0") })}</span>
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="label text-highlight">{t("suspect.label")}</p>
            <h1 className="mt-1 font-display text-xl">{p.fullName}</h1>
            <p className="text-sm text-muted">{p.age} · {p.role}</p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-7">
          <section><SectionTitle>{t("suspect.statement")}</SectionTitle>
            <blockquote className="rounded-r-md border-l-[3px] border-highlight bg-surface px-4 py-3 font-display text-quote italic">“{p.statement}”</blockquote>
          </section>
          <section><SectionTitle>{t("suspect.sheet")}</SectionTitle>
            <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
              <div className="px-4 py-3"><dt className="label text-highlight">{t("suspect.relation")}</dt><dd className="mt-1 text-sm">{p.relation}</dd></div>
              <div className="px-4 py-3"><dt className="label text-highlight">{t("suspect.motive")}</dt><dd className="mt-1 text-sm">{p.motive}</dd></div>
            </dl>
          </section>
          <section><SectionTitle>{t("suspect.facts")}</SectionTitle>
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {p.facts.map((f) => <li key={f} className="flex gap-3 px-4 py-3 text-sm"><Diamond aria-hidden className="mt-0.5 size-3.5 shrink-0 text-highlight" />{f}</li>)}
            </ul>
          </section>
          <section><SectionTitle>{t("suspect.docs")}</SectionTitle>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
              {docs.map((d) => <li key={d.id}><DocRow d={d} t={t} read={opened.has(d.code)} href={`${base}/documentos/${d.id}`} /></li>)}
            </ul>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <AddNote refCode={p.code} />
            <ButtonLink href={`${base}/suspeitos/${next.id}`} variant="secondary" size="lg">{t("suspect.next", { name: next.name })}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
          </div>
        </div>
      </div>
    </FreePage>
  );
}
