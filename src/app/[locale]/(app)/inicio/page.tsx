import Link from "next/link";
import { ArrowRight, FolderSearch, Dices, Gift } from "lucide-react";
import { PageTitle, ProgressBar, SectionTitle } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { db, listCases, listGames, localeFrom, requireAccess } from "@/lib/server";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const user = await requireAccess();
  const cases = listCases(locale).filter((c) => c.status === "publicado");
  const games = listGames(locale);
  const progress = (await db.listProgress(user.id)).filter((p) => p.status === "in_progress" && cases.some((c) => c.slug === p.caseSlug));
  const resume = progress[0] ? cases.find((c) => c.slug === progress[0].caseSlug) : undefined;
  const sections = [
    { href: `/${locale}/casos`, icon: <FolderSearch />, title: t("nav.cases"), text: t("home.cases", { n: cases.length }) },
    { href: `/${locale}/jogos`, icon: <Dices />, title: t("nav.games"), text: t("home.games", { n: games.filter((g) => !g.bonus).length }) },
    { href: `/${locale}/bonus`, icon: <Gift />, title: t("nav.bonus"), text: t("home.bonus", { n: games.filter((g) => g.bonus).length }) },
  ];
  return (
    <>
      <PageTitle title={t("home.title")} lead={t("home.lead")} />
      {resume && progress[0] && (
        <section className="mb-10">
          <SectionTitle>{t("home.continue")}</SectionTitle>
          <Link href={`/${locale}/casos/${resume.slug}/etapa/${Math.min(progress[0].currentStage, 5)}`}
            className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4 transition duration-fast hover:border-border-input">
            <div className="min-w-0 flex-1">
              <p className="label text-accent">{t("case.number", { n: String(resume.number).padStart(3, "0") })}</p>
              <p className="mt-1 truncate font-display text-lg">{resume.title}</p>
              <div className="mt-3 max-w-xs"><ProgressBar value={progress[0].maxStage} max={7} label={t("case.continueAt", { n: progress[0].currentStage })} /></div>
              <p className="mt-1.5 text-xs text-highlight">{t("case.continueAt", { n: progress[0].currentStage })}</p>
            </div>
            <ArrowRight aria-hidden className="size-5 text-muted" />
          </Link>
        </section>
      )}
      <ul className="grid gap-4 sm:grid-cols-3">
        {sections.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-5 transition duration-fast hover:border-border-input">
              <span aria-hidden className="grid size-10 place-items-center rounded-md bg-surface-raised text-highlight [&>svg]:size-5">{s.icon}</span>
              <span className="text-lg">{s.title}</span>
              <span className="text-sm text-muted">{s.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
