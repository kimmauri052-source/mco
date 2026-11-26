import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Dices, Gift } from "lucide-react";
import { PageTitle, ProgressBar, buttonClass, cx } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { db, listCases, listGames, localeFrom, requireAccess } from "@/lib/server";

/** Início: "Casos" em destaque (o produto principal), com "continue de onde parou" dentro dele. */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const user = await requireAccess();
  const cases = listCases(locale).filter((c) => c.status === "publicado");
  const games = listGames(locale);
  const progress = (await db.listProgress(user.id)).find((p) => p.status === "in_progress" && cases.some((c) => c.slug === p.caseSlug));
  const resume = progress ? cases.find((c) => c.slug === progress.caseSlug) : undefined;
  const featured = resume ?? cases[0];
  const stage = progress ? Math.min(progress.currentStage, 5) : 1;
  const small = [
    { href: `/${locale}/jogos`, icon: <Dices />, title: t("nav.games"), text: t("home.games", { n: games.filter((g) => !g.bonus).length }) },
    { href: `/${locale}/bonus`, icon: <Gift />, title: t("nav.bonus"), text: t("home.bonus", { n: games.filter((g) => g.bonus).length }) },
  ];
  return (
    <>
      <PageTitle title={t("home.title")} lead={t("home.lead")} />

      <section aria-labelledby="home-cases" className="group relative mb-4 overflow-hidden rounded-lg border border-border bg-surface transition duration-base hover:border-border-input focus-within:border-border-input">
        {featured && (
          <div aria-hidden className="absolute inset-0">
            <Image src={featured.cover} alt="" fill priority sizes="(min-width:1024px) 900px, 100vw" className="object-cover opacity-50 transition duration-base group-hover:scale-[1.02]" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-transparent" />
          </div>
        )}
        <div className="relative flex min-h-64 flex-col justify-end gap-3 p-5 sm:min-h-72 sm:p-7">
          <p className="label text-accent">{t("nav.cases")}</p>
          <h2 id="home-cases" className="font-display text-xl sm:text-display">
            <Link href={`/${locale}/casos`} className="after:absolute after:inset-0 focus-visible:outline-none">{cases.length === 1 ? t("home.cases1") : t("home.cases", { n: cases.length })}</Link>
          </h2>
          {resume && progress ? (
            <div className="relative z-10 flex max-w-reading flex-col gap-2 rounded-md bg-bg/70 p-3 backdrop-blur">
              <p className="label text-highlight">{t("home.continue")}</p>
              <p className="font-display text-lg">{resume.title}</p>
              <ProgressBar value={progress.maxStage} max={7} label={t("case.continueAt", { n: stage })} />
              <Link href={`/${locale}/casos/${resume.slug}/etapa/${stage}`} className={cx(buttonClass("highlight", "md"), "mt-1 self-start")}>
                {t("case.continueAt", { n: stage })}<ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          ) : (
            <span aria-hidden className={cx(buttonClass("primary", "md"), "self-start")}>{t("home.browse")}<ArrowRight className="size-4" /></span>
          )}
        </div>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2">
        {small.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="flex h-full items-center gap-4 rounded-lg border border-border bg-surface p-4 transition duration-fast hover:border-border-input">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-md bg-surface-raised text-highlight [&>svg]:size-5">{s.icon}</span>
              <span className="min-w-0 flex-1"><span className="block text-lg">{s.title}</span><span className="block text-sm text-muted">{s.text}</span></span>
              <ArrowRight aria-hidden className="size-4 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
