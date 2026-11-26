"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, loadCase, loadSolution, requireAccess } from "./server";
import { DuplicateError, type AccusationAnswers, type AccusationResult } from "./data/types";
import { isLocale, type Locale } from "./i18n";
import type { CaseContent, Solution } from "./content-schema";

const Slug = z.string().regex(/^[a-z0-9-]+$/);
const Loc = z.string().refine(isLocale);

function caseBase(locale: string, slug: string) {
  return `/${locale}/casos/${slug}`;
}

export async function startCase(locale: string, slug: string) {
  const user = await requireAccess();
  Slug.parse(slug); Loc.parse(locale);
  loadCase(slug, locale as Locale);
  const p = await db.startCase(user.id, slug);
  redirect(`${caseBase(locale, slug)}/etapa/${Math.min(p.currentStage, 5)}`);
}

export async function goToStage(locale: string, slug: string, stage: number) {
  const user = await requireAccess();
  Slug.parse(slug); Loc.parse(locale);
  const n = z.number().int().min(1).max(6).parse(stage);
  await db.reachStage(user.id, slug, n);
  revalidatePath(caseBase(locale, slug), "layout");
  redirect(n === 6 ? `${caseBase(locale, slug)}/acusacao` : `${caseBase(locale, slug)}/etapa/${n}`);
}

export async function markOpened(slug: string, code: string) {
  const user = await requireAccess();
  Slug.parse(slug);
  z.string().max(12).parse(code);
  await db.markOpened(user.id, slug, code);
}

export async function saveNotes(slug: string, body: string) {
  const user = await requireAccess();
  Slug.parse(slug);
  const text = z.string().max(50_000).parse(body);
  const n = await db.saveNotes(user.id, slug, text);
  return { updatedAt: n.updatedAt };
}

export async function resetCase(locale: string, slug: string) {
  const user = await requireAccess();
  Slug.parse(slug); Loc.parse(locale);
  await db.resetCase(user.id, slug);
  revalidatePath(`/${locale}`, "layout");
  redirect(`${caseBase(locale, slug)}/etapa/1`);
}

export async function saveGame(slug: string, data: Record<string, unknown>) {
  const user = await requireAccess();
  Slug.parse(slug);
  if (JSON.stringify(data).length > 20_000) throw new Error("dados grandes demais");
  await db.saveGame(user.id, slug, data);
}

/** Corrige a acusação. Roda só no servidor: o gabarito nunca vai para o navegador. */
function grade(c: CaseContent, s: Solution, a: AccusationAnswers): AccusationResult {
  const key = new Set(s.evidence.key);
  const keyHits = a.evidence.filter((e) => key.has(e)).length;
  const hasWrong = a.evidence.some((e) => s.evidence.wrong.includes(e));
  return {
    who: a.who === s.who,
    motive: a.motive === s.motive,
    time: a.time === s.time,
    evidence: keyHits >= s.evidence.minKey && !hasWrong,
  };
}

export type SubmitState = { error?: "invalid" | "failed" } | undefined;

export async function submitAccusation(locale: string, slug: string, answers: AccusationAnswers): Promise<SubmitState> {
  const user = await requireAccess();
  Slug.parse(slug); Loc.parse(locale);
  const { data: c } = loadCase(slug, locale as Locale);
  const keys = (list: { key: string }[]) => list.map((o) => o.key) as [string, ...string[]];
  const parsed = z
    .object({
      who: z.enum(keys(c.accusation.who)),
      motive: z.enum(keys(c.accusation.motive)),
      time: z.enum(keys(c.accusation.time)),
      evidence: z
        .array(z.enum(keys(c.accusation.evidence.options)))
        .min(c.accusation.evidence.min)
        .max(c.accusation.evidence.max)
        .refine((a) => new Set(a).size === a.length),
    })
    .safeParse(answers);
  if (!parsed.success) return { error: "invalid" };

  const progress = (await db.getProgress(user.id, slug)) ?? (await db.startCase(user.id, slug));
  const existing = await db.getAccusation(user.id, slug, progress.attempt);
  if (!existing) {
    const result = grade(c, loadSolution(slug), parsed.data);
    const score = Object.values(result).filter(Boolean).length;
    try {
      await db.insertAccusation({
        userId: user.id, caseSlug: slug, attempt: progress.attempt,
        answers: parsed.data, result, score, submittedAt: new Date().toISOString(),
      });
    } catch (e) {
      // clique duplo: a primeira gravação vale
      if (!(e instanceof DuplicateError)) return { error: "failed" };
    }
    await db.reachStage(user.id, slug, 7);
  }
  revalidatePath(`/${locale}`, "layout");
  redirect(`${caseBase(locale, slug)}/resolucao`);
}
