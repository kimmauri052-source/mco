import { redirect } from "next/navigation";
import { caseContext } from "@/lib/case-context";
import { CaseHeader } from "@/components/case/case-header";
import { AccusationWizard } from "@/components/case/accusation-wizard";
import { StageStepper } from "@/components/ui";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  const { c, t, base, accusation, progress } = ctx;
  if (accusation) redirect(`${base}/resolucao`);
  const photo = new Map(c.people.map((p) => [p.id, p.photo]));
  const a = c.accusation;
  const L = (k: Parameters<typeof t>[0], v?: Record<string, string | number>) => t(k, v);
  return (
    <>
      <CaseHeader focus backHref={`${base}/dossie`} backLabel={t("case.back")} kicker={t("case.number", { n: String(c.number).padStart(3, "0") })} title={t("acc.kicker")} dossierHref={`${base}/dossie`} dossierLabel={t("case.dossier")} />
      <div className="mb-8"><StageStepper current={6} max={progress?.maxStage ?? 1} label={t("stage.progress")} title={t("stage.label", { n: 6, name: t("stage.6") })} /></div>
      <AccusationWizard
        locale={locale} slug={slug}
        questions={[
          { id: "who", prompt: a.whoPrompt, multi: false, options: a.who.map((o) => ({ ...o, photo: o.personId ? photo.get(o.personId) : undefined })) },
          { id: "motive", prompt: a.motivePrompt, multi: false, options: a.motive },
          { id: "time", prompt: a.timePrompt, multi: false, options: a.time },
          { id: "evidence", prompt: a.evidencePrompt, multi: true, min: a.evidence.min, max: a.evidence.max, options: a.evidence.options },
        ]}
        labels={{
          kicker: L("acc.kicker"), before: L("acc.before"), beforeBody: L("acc.beforeBody"), beforeWarn: L("acc.beforeWarn"),
          keep: L("acc.keep"), keepHref: `${base}/dossie`, start: L("acc.start"), q: L("acc.q"), pickOne: L("acc.pickOne"), pickMany: L("acc.pickMany"),
          selected: L("acc.selected"), max: L("acc.max"), back: L("acc.back"), next: L("acc.next"), submit: L("acc.submit"),
          confirm: L("acc.confirm"), sending: L("acc.sending"), error: L("acc.error"),
        }}
      />
    </>
  );
}
