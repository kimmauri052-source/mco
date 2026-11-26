import { caseContext } from "@/lib/case-context";
import { FreePage } from "@/components/case/free-page";
import { EvidenceList } from "@/components/case/views";
import { Counter } from "@/components/ui";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  const { t, counts } = ctx;
  return (
    <FreePage ctx={ctx} kicker={t("evidence.kicker")} title={t("case.evidence")} lead={t("evidence.lead")}>
      <Counter done={counts.evidence.done} total={counts.evidence.total} text={t("count.evidence", { a: counts.evidence.done, b: counts.evidence.total })} />
      <EvidenceList ctx={ctx} withRefs />
    </FreePage>
  );
}
