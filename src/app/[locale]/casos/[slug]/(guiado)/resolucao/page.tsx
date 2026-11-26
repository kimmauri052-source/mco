import { redirect } from "next/navigation";
import { Check, X, RotateCcw } from "lucide-react";
import { caseContext } from "@/lib/case-context";
import { loadSolution } from "@/lib/server";
import { resetCase } from "@/lib/actions";
import { CaseHeader } from "@/components/case/case-header";
import { Markdown } from "@/components/case/markdown";
import { ButtonLink, SectionTitle, StageStepper, cx } from "@/components/ui";
import { ConfirmSubmit } from "@/components/confirm-submit";

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  const { c, t, base, accusation, contentLocale } = ctx;
  if (!accusation) redirect(`${base}/acusacao`);
  const sol = loadSolution(slug);
  const r = sol.resolution[contentLocale] ?? sol.resolution["pt-BR"];
  const labelOf = (list: { key: string; label: string }[], k: string) => list.find((o) => o.key === k)?.label ?? k;
  const a = accusation.answers;
  const rows = [
    { id: "who", title: t("acc.q.who"), ok: accusation.result.who, yours: labelOf(c.accusation.who, a.who), why: r.perQuestion.who },
    { id: "motive", title: t("acc.q.motive"), ok: accusation.result.motive, yours: labelOf(c.accusation.motive, a.motive), why: r.perQuestion.motive },
    { id: "time", title: t("acc.q.time"), ok: accusation.result.time, yours: labelOf(c.accusation.time, a.time), why: r.perQuestion.time },
    { id: "evidence", title: t("acc.q.evidence"), ok: accusation.result.evidence, yours: a.evidence.map((k) => labelOf(c.accusation.evidence.options, k)).join(" · "), why: r.perQuestion.evidence },
  ];
  const reset = resetCase.bind(null, locale, slug);
  return (
    <>
      <CaseHeader focus backHref={`/${locale}/casos`} backLabel={t("res.back")} kicker={t("case.number", { n: String(c.number).padStart(3, "0") })} title={t("res.kicker")} dossierHref={`${base}/dossie`} dossierLabel={t("case.dossier")} />
      <div className="mb-8"><StageStepper current={7} max={7} label={t("stage.progress")} title={t("stage.label", { n: 7, name: t("stage.7") })} /></div>
      <div className="max-w-reading">
        <p className="label text-accent">{t("res.kicker")}</p>
        <p className="mt-2 font-display text-display"><span className={accusation.score === 4 ? "text-success" : ""}>{t("res.score", { a: accusation.score })}</span></p>
        <p className="text-muted">{t("res.scoreLabel")}</p>

        <ul className="mt-8 flex flex-col gap-3">
          {rows.map((x) => (
            <li key={x.id} className={cx("rounded-lg border bg-surface p-4", x.ok ? "border-success/50" : "border-danger/50")}>
              <p className={cx("flex items-center gap-2 text-sm font-semibold", x.ok ? "text-success" : "text-danger")}>
                {x.ok ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}{x.title} · {x.ok ? t("res.right") : t("res.wrong")}
              </p>
              <p className="mt-2 text-sm"><span className="text-subtle">{t("res.yours")}: </span>{x.yours}</p>
              <p className="mt-2 text-sm text-muted">{x.why}</p>
            </li>
          ))}
        </ul>

        <section className="mt-12">
          <SectionTitle>{t("res.whatHappened")}</SectionTitle>
          <h2 className="font-display text-xl">{r.title}</h2>
          <Markdown source={r.body} className="mt-2 text-base" />
        </section>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <ButtonLink href={`/${locale}/casos`} variant="primary" size="lg">{t("res.back")}</ButtonLink>
          <form action={reset}><ConfirmSubmit message={t("dossier.resetConfirm")} variant="secondary" size="lg" full><RotateCcw aria-hidden className="size-4" />{t("res.retry")}</ConfirmSubmit></form>
        </div>
      </div>
    </>
  );
}
