import Image from "next/image";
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
        {e.image && (
          <a href={e.image} target="_blank" rel="noopener" className="group relative mb-6 block aspect-[3/2] overflow-hidden rounded-lg border border-border">
            <Image src={e.image} alt={e.title} fill sizes="(min-width:768px) 688px, 100vw" className="object-cover" priority />
            <span className="absolute right-3 bottom-3 rounded-md bg-bg/80 px-2 py-1 text-xs">{t("scene.zoom")}</span>
          </a>
        )}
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
