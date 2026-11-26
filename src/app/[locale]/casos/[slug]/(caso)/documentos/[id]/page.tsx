import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { Markdown } from "@/components/case/markdown";
import { AddNote } from "@/components/case/notes";
import { MarkOpened } from "@/components/case/mark-opened";
import { ButtonLink } from "@/components/ui";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string; id: string }> }) {
  const { locale, slug, id } = await params;
  const ctx = await caseContext(locale, slug);
  const { c, t, base, opened } = ctx;
  const i = c.documents.findIndex((d) => d.id === id);
  if (i < 0) notFound();
  const d = c.documents[i];
  const next = c.documents[(i + 1) % c.documents.length];
  return (
    <FreePage ctx={ctx} kicker="" title="" headerTitle={d.title} backHref={`${base}/documentos`}>
      <MarkOpened slug={slug} code={d.code} already={opened.has(d.code)} />
      <article className="max-w-reading rounded-lg border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div className="font-mono text-xs text-subtle"><p>{c.briefing.agency}</p><p>{c.briefing.caseNumber} · {d.code}</p></div>
          <span className="label -rotate-3 border-2 border-danger px-2 py-0.5 text-danger">{t("briefing.reserved")}</span>
        </div>
        <p className="label mt-5 text-highlight">{t(`docs.${d.group}`)}</p>
        <h1 className="mt-1 font-display text-xl">{d.title}</h1>
        <p className="mt-1 text-sm text-subtle">{d.subtitle}</p>
        <Markdown source={d.body} className="mt-4" />
      </article>
      <div className="mt-6 grid max-w-reading gap-3 sm:grid-cols-2">
        <AddNote refCode={d.code} />
        <ButtonLink href={`${base}/documentos/${next.id}`} variant="secondary" size="lg">{t("docs.next")}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
      </div>
    </FreePage>
  );
}
