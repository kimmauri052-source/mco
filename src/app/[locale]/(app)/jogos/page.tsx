import type { Metadata } from "next";
import { Dices } from "lucide-react";
import { GameCard } from "@/components/game-card";
import { ChipLink, EmptyState, PageTitle } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { listGames, localeFrom, requireAccess } from "@/lib/server";

export const metadata: Metadata = { title: "Jogos" };
const FILTERS = ["todos", "casal", "grupo", "adulto"] as const;

export default async function GamesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ filtro?: string }> }) {
  const locale = await localeFrom(params);
  await requireAccess();
  const t = getT(locale);
  const f = (FILTERS as readonly string[]).includes((await searchParams).filtro ?? "") ? (await searchParams).filtro! : "todos";
  const games = listGames(locale).filter((g) => !g.bonus).filter((g) =>
    f === "todos" ? true : f === "adulto" ? g.adult : g.audience.includes(f as "casal" | "grupo"));
  const label = { todos: t("games.all"), casal: t("games.casal"), grupo: t("games.grupo"), adulto: t("games.adult") };
  return (
    <>
      <PageTitle kicker={t("games.kicker")} title={t("games.title")} lead={t("games.lead")} />
      <nav aria-label={t("games.kicker")} className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((x) => <ChipLink key={x} href={x === "todos" ? `/${locale}/jogos` : `/${locale}/jogos?filtro=${x}`} active={f === x}>{label[x]}</ChipLink>)}
      </nav>
      {games.length === 0
        ? <EmptyState icon={<Dices className="size-8" />} title={t("games.empty")} />
        : <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{games.map((g) => <li key={g.slug}><GameCard g={g} t={t} href={`/${locale}/jogos/${g.slug}`} /></li>)}</ul>}
    </>
  );
}
