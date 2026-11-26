import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { DocumentList } from "@/components/case/views";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  return <FreePage ctx={ctx} kicker={ctx.t("docs.kicker")} title={ctx.t("case.documents")} lead={ctx.t("docs.lead")}><DocumentList ctx={ctx} /></FreePage>;
}
