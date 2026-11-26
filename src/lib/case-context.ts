import "server-only";
import { cache } from "react";
import { db, loadCase, localeFrom, requireAccess, reviewables } from "./server";
import { getT } from "./i18n";

/** Tudo o que uma página de caso precisa. Memoizado por requisição. */
export const caseContext = cache(async (locale: string, slug: string) => {
  const loc = await localeFrom(Promise.resolve({ locale }));
  const user = await requireAccess();
  const { data: c, locale: contentLocale } = loadCase(slug, loc);
  const progress = await db.getProgress(user.id, slug);
  const accusation = progress ? await db.getAccusation(user.id, slug, progress.attempt) : null;
  const opened = new Set(progress?.openedItems ?? []);
  const r = reviewables(c);
  const count = (codes: string[]) => codes.filter((x) => opened.has(x)).length;
  return {
    locale: loc, t: getT(loc), user, c, contentLocale, progress, accusation, opened,
    base: `/${loc}/casos/${slug}`,
    counts: {
      people: { done: count(r.people), total: r.people.length },
      evidence: { done: count(r.evidence), total: r.evidence.length },
      documents: { done: count(r.documents), total: r.documents.length },
    },
  };
});
export type CaseCtx = Awaited<ReturnType<typeof caseContext>>;
