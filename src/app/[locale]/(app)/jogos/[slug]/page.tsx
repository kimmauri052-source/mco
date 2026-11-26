import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { GamePlayer } from "@/components/game-player";
import { Badge, SectionTitle } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { db, listGames, localeFrom, requireAccess } from "@/lib/server";

export default async function GamePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const locale = await localeFrom(params);
  const { slug } = await params;
  const user = await requireAccess();
  const t = getT(locale);
  const g = listGames(locale).find((x) => x.slug === slug);
  if (!g) notFound();
  const initial = await db.getGameSave(user.id, slug);
  return (
    <>
      <Link href={`/${locale}/${g.bonus ? "bonus" : "jogos"}`} className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-text">
        <ArrowLeft aria-hidden className="size-4" />{g.bonus ? t("bonus.title") : t("games.back")}
      </Link>
      <header className="mb-8 max-w-reading">
        <p className="label text-highlight">{g.bonus ? t("bonus.kicker") : t("games.kicker")}</p>
        <h1 className="mt-2 font-display text-xl sm:text-display">{g.title}</h1>
        <p className="mt-3 text-muted">{g.subtitle}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge>{g.players}</Badge><Badge>{g.items.length} {g.itemLabel}</Badge>{g.adult && <Badge tone="danger">+18</Badge>}
        </div>
      </header>
      <section className="mb-10 max-w-reading">
        <SectionTitle>{t("games.how")}</SectionTitle>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted marker:text-highlight">{g.howTo.map((h, i) => <li key={i}>{h}</li>)}</ol>
      </section>
      <section aria-label={t("games.play")}>
        <SectionTitle>{t("games.play")}</SectionTitle>
        <GamePlayer slug={g.slug} mode={g.mode} items={g.items} initial={initial}
          labels={{ card: t("games.card"), nextCard: t("games.nextCard"), shuffle: t("games.shuffle"), answerPlaceholder: t("games.answerPlaceholder"), reveal: t("games.reveal"), saved: t("games.saved"), done: t("games.done") }} />
      </section>
    </>
  );
}
