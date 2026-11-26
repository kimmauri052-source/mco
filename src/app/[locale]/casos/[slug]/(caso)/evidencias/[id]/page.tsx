import { ZoomImage } from "@/components/case/zoom-image";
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
  const list = c.evidence.filter((e) => e.kind !== "referencia");
  const i = list.findIndex((e) => e.id === id);
  if (i < 0) notFound();
  const e = list[i];
  const next = list[(i + 1) % list.length];
  return (
    <FreePage ctx={ctx} kicker="" title="" headerTitle={t("evidence.title", { code: e.code })} backHref={`${base}/evidencias`}>
      <MarkOpened slug={slug} code={e.code} already={opened.has(e.code)} />
      <article className="max-w-reading">
        {e.image && <ZoomImage src={e.image} alt={e.title} zoomLabel={t("scene.zoom")} closeLabel={t("nav.close")} />}
        <p className="label text-highlight">{e.code} · {e.marker}</p>
        <h1 className="mt-1 font-display text-xl">{e.title}</h1>
        <p className="mt-1 text-sm text-subtle">{e.location}</p>
        <Markdown source={e.body} className="mt-4" />
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <AddNote refCode={e.code} />
          <ButtonLink href={`${base}/evidencias/${next.id}`} variant="secondary" size="lg">{next.title}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
        </div>
      </article>
    </FreePage>
  );
}
