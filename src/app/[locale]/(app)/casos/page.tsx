import type { Metadata } from "next";
import { CaseCard, UpcomingCard } from "@/components/case-card";
import { EmptyState, PageTitle, SectionTitle } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { db, listCases, localeFrom, requireAccess, upcoming } from "@/lib/server";

export const metadata: Metadata = { title: "Casos" };

export default async function CasesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await localeFrom(params);
  const t = getT(locale);
  const user = await requireAccess();
  const cases = listCases(locale).filter((c) => c.status === "publicado");
  const progress = await db.listProgress(user.id);
  const bySlug = new Map(progress.map((p) => [p.caseSlug, p]));
  const accusations = new Map(
    await Promise.all(cases.map(async (c) => {
      const p = bySlug.get(c.slug);
      return [c.slug, p ? await db.getAccusation(user.id, c.slug, p.attempt) : null] as const;
    })),
  );
  const regular = cases.filter((c) => c.kind === "caso");
  const movies = cases.filter((c) => c.kind === "filme");
  const soon = upcoming();

  return (
    <>
      <PageTitle kicker={t("cases.kicker")} title={t("cases.title")} lead={t("cases.lead")} />
      {cases.length === 0 && <EmptyState title={t("cases.empty")} />}
      {regular.length > 0 && (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {regular.map((c) => (
            <li key={c.slug} className="flex">
              <CaseCard c={c} t={t} href={`/${locale}/casos/${c.slug}`} progress={bySlug.get(c.slug)} accusation={accusations.get(c.slug)} />
            </li>
          ))}
        </ul>
      )}
      {movies.length > 0 && (
        <section className="mt-12">
          <SectionTitle>{t("cases.movies")}</SectionTitle>
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {movies.map((c) => <li key={c.slug} className="flex"><CaseCard c={c} t={t} href={`/${locale}/casos/${c.slug}`} progress={bySlug.get(c.slug)} accusation={accusations.get(c.slug)} /></li>)}
          </ul>
        </section>
      )}
      <section className="mt-12">
        <SectionTitle aside={t("cases.upcomingLead")}>{t("cases.upcoming")}</SectionTitle>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {soon.numbers.map((n) => <li key={n}><UpcomingCard n={n} t={t} /></li>)}
        </ul>
      </section>
    </>
  );
}
