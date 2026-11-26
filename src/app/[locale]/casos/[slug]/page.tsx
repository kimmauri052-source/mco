import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { caseContext } from "@/lib/case-context";
import { startCase } from "@/lib/actions";
import { Button, DifficultyBadge, DurationBadge, ButtonLink } from "@/components/ui";
import { LangToggle } from "@/components/shell/lang-toggle";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const { c, t } = await caseContext(locale, slug);
  return { title: `${t("case.number", { n: String(c.number).padStart(3, "0") })} · ${c.title}` };
}

export default async function CaseIntro({ params }: P) {
  const { locale, slug } = await params;
  const ctx = await caseContext(locale, slug);
  const { c, t, progress, accusation, contentLocale, base } = ctx;
  const num = String(c.number).padStart(3, "0");
  const start = startCase.bind(null, locale, slug);
  return (
    <>
      <div className="relative min-h-dvh">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[55vh] overflow-hidden">
          <Image src={c.cover} alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-b from-bg/30 via-bg/70 to-bg" />
        </div>
        <div className="relative mx-auto max-w-reading px-4 pt-6 pb-16 sm:px-6">
          <div className="mb-16 flex items-center justify-between">
            <Link href={`/${locale}/casos`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-text"><ArrowLeft aria-hidden className="size-4" />{t("case.allCases")}</Link>
            <LangToggle locale={ctx.locale} label={t("lang.label")} />
          </div>
          {contentLocale !== locale && <p role="status" className="mb-6 rounded-md border border-warning/50 bg-surface px-4 py-3 text-sm text-warning">{t("intro.fallback")}</p>}
          <span className="label inline-block -rotate-3 border-2 border-danger px-2 py-0.5 text-danger">{t("intro.stamp")}</span>
          <p className="label mt-6 text-accent">{t("case.number", { n: num })}</p>
          <h1 className="mt-2 font-display text-xl sm:text-display">{c.title}</h1>
          <p className="mt-3 font-display text-quote text-muted italic">{c.tagline}</p>

          <section className="mt-10"><h2 className="label text-highlight">{t("intro.what")}</h2><p className="mt-2 text-muted">{c.intro.whatHappened}</p></section>
          <section className="mt-8"><h2 className="label text-highlight">{t("intro.mission")}</h2><p className="mt-2">{c.intro.mission}</p></section>
          <section className="mt-8">
            <h2 className="label text-highlight">{t("intro.how")}</h2>
            <ol className="mt-3 flex flex-col gap-3">
              {(["intro.how1", "intro.how2", "intro.how3"] as const).map((k, i) => (
                <li key={k} className="flex gap-3 text-sm text-muted">
                  <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-raised font-mono text-xs text-highlight">{i + 1}</span>{t(k)}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-subtle">{t("intro.hint")}</p>
          </section>

          <div className="mt-10 flex flex-wrap items-center gap-2">
            <DifficultyBadge level={c.difficulty} label={t(`difficulty.${c.difficulty}`)} srPrefix={t("difficulty.label")} />
            <DurationBadge label={t("duration", { a: c.duration[0], b: c.duration[1] })} />
          </div>
          <div className="mt-6">
            {accusation
              ? <ButtonLink href={`${base}/resolucao`} variant="primary" size="lg" full>{t("res.kicker")}<ArrowRight aria-hidden className="size-4" /></ButtonLink>
              : <form action={start}>
                  <Button type="submit" variant="primary" size="lg" full>
                    {progress && progress.maxStage > 1 ? t("intro.resume", { n: Math.min(progress.currentStage, 5) }) : t("intro.start")}
                    <ArrowRight aria-hidden className="size-4" />
                  </Button>
                </form>}
          </div>
        </div>
      </div>
    </>
  );
}
