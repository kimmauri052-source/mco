import { notFound, redirect } from "next/navigation";
import { ArrowRight, NotebookPen } from "lucide-react";
import { caseContext } from "@/lib/case-context";
import { goToStage } from "@/lib/actions";
import { Button, Callout, StageStepper } from "@/components/ui";
import { CaseHeader } from "@/components/case/case-header";
import { BriefingView, DocumentList, ReflectionView, SceneView, SuspectGrid, TimelineView } from "@/components/case/views";
import { OpenNotesButton } from "@/components/case/open-notes";
import type { MessageKey } from "@/lib/i18n";

type P = { params: Promise<{ locale: string; slug: string; n: string }>; searchParams: Promise<{ pessoa?: string; faixa?: string }> };

export default async function StagePage({ params, searchParams }: P) {
  const { locale, slug, n: raw } = await params;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 7) notFound();
  const ctx = await caseContext(locale, slug);
  const { t, c, progress, accusation, base } = ctx;
  const max = progress?.maxStage ?? 1;
  if (!progress) redirect(base);
  if (n === 6) redirect(`${base}/acusacao`);
  if (n === 7) redirect(accusation ? `${base}/resolucao` : `${base}/acusacao`);
  if (n > max) redirect(`${base}/etapa/${Math.min(max, 5)}`);

  const name = (k: number) => t(`stage.${k}` as MessageKey);
  const next = goToStage.bind(null, locale, slug, n + 1);
  const sp = await searchParams;
  return (
    <>
      <CaseHeader focus backHref={base} backLabel={t("case.back")} kicker={t("case.number", { n: String(c.number).padStart(3, "0") })} title={c.title} dossierHref={`${base}/dossie`} dossierLabel={t("case.dossier")} />
      <div className="mb-6"><StageStepper current={n} max={max} label={t("stage.progress")} title={t("stage.label", { n, name: name(n) })} /></div>
      <Callout title={t("stage.todo")}>{t(`stage.${n}.todo` as MessageKey)}</Callout>

      {n === 1 && <BriefingView ctx={ctx} />}
      {n === 2 && <SuspectGrid ctx={ctx} />}
      {n === 3 && <SceneView ctx={ctx} />}
      {n === 4 && <DocumentList ctx={ctx} />}
      {n === 5 && (
        <>
          <ReflectionView ctx={ctx} />
          <div className="mb-10"><OpenNotesButton label={t("review.openNotes")} icon={<NotebookPen aria-hidden className="size-4" />} /></div>
          <h2 className="label mb-1 text-highlight">{t("timeline.kicker")}</h2>
          <p className="mb-4 font-display text-xl">{t("timeline.title")}</p>
          <TimelineView ctx={ctx} path={`${base}/etapa/5`} pessoa={sp.pessoa} faixa={sp.faixa} />
        </>
      )}

      <form action={next} data-sticky-cta data-full className="sticky bottom-0 z-10 -mx-4 mt-10 border-t border-border bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
        <div className="mx-auto max-w-reading">
          <Button type="submit" variant={n === 5 ? "primary" : "highlight"} size="lg" full>
          {n === 5 ? t("stage.toAccuse") : t("stage.next", { name: name(n + 1) })}<ArrowRight aria-hidden className="size-4" />
        </Button>
        </div>
      </form>
    </>
  );
}
