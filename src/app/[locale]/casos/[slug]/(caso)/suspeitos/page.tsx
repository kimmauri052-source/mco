import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { SuspectGrid } from "@/components/case/views";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  return <FreePage ctx={ctx} kicker={ctx.t("suspects.kicker")} title={ctx.t("case.suspects")} lead={ctx.t("suspects.lead")}><SuspectGrid ctx={ctx} /></FreePage>;
}
