import type { ReactNode } from "react";
import type { CaseCtx } from "@/lib/case-context";
import { CaseHeader } from "./case-header";
import { PageTitle } from "@/components/ui";

/** Moldura das seções de investigação livre: cabeçalho com "voltar à etapa" e título. */
export function FreePage({ ctx, title, kicker, lead, children, headerTitle, backHref }: { ctx: CaseCtx; title: string; kicker: string; lead?: string; children: ReactNode; headerTitle?: string; backHref?: string }) {
  const { t, base, progress } = ctx;
  const stage = Math.min(progress?.currentStage ?? 1, 5);
  return (
    <>
      <CaseHeader backHref={backHref ?? `${base}/dossie`} backLabel={t("case.back")} kicker={t("case.free")} title={headerTitle ?? title}
        stageHref={progress ? `${base}/etapa/${stage}` : base} stageLabel={t("case.backToStage", { n: stage })} />
      {!headerTitle && <PageTitle kicker={kicker} title={title} lead={lead} />}
      {children}
    </>
  );
}
