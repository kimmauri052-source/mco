import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { TimelineView } from "@/components/case/views";

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ pessoa?: string; faixa?: string }> }) {
  const { locale, slug } = await params;
  const sp = await searchParams;
  const ctx = await caseContext(locale, slug);
  return (
    <FreePage ctx={ctx} kicker={ctx.t("timeline.kicker")} title={ctx.t("timeline.title")} lead={ctx.t("timeline.lead")}>
      <TimelineView ctx={ctx} path={`${ctx.base}/linha-do-tempo`} pessoa={sp.pessoa} faixa={sp.faixa} />
    </FreePage>
  );
}
