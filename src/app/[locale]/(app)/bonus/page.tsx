import type { Metadata } from "next";
import { GameCard } from "@/components/game-card";
import { PageTitle } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { listGames, localeFrom, requireAccess } from "@/lib/server";

export const metadata: Metadata = { title: "Bônus" };

export default async function BonusPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  await requireAccess();
  const t = getT(locale);
  const bonus = listGames(locale).filter((g) => g.bonus);
  return (
    <>
      <PageTitle kicker={t("bonus.kicker")} title={t("bonus.title")} lead={t("bonus.lead")} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {bonus.map((g, i) => <li key={g.slug}><GameCard g={g} t={t} kicker={t("bonus.n", { n: String(i + 1).padStart(2, "0") })} href={`/${locale}/jogos/${g.slug}`} /></li>)}
      </ul>
    </>
  );
}
