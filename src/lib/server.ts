import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { fakeData } from "./data/fake";
import type { DataLayer } from "./data/types";
import { readCase, readSolutionUnsafe, caseSlugs, readJson } from "./content-fs";
import { GameContent } from "./game-schema";
import fs from "node:fs";
import path from "node:path";
import { isLocale, type Locale } from "./i18n";
import type { CaseContent } from "./content-schema";

/** Troque aqui pela implementação do Supabase no /replica-backend. */
export const db: DataLayer = fakeData;

export const USER_COOKIE = "uid";

/** Usuário atual. PROVISÓRIO: um id anônimo em cookie, criado pelo proxy. Sem login ainda. */
export async function currentUser(): Promise<{ id: string }> {
  const id = (await cookies()).get(USER_COOKIE)?.value;
  if (!id) redirect("/");
  return { id };
}

/** Acesso pago. PROVISÓRIO: todo mundo tem acesso até o /replica-backend ligar o checkout. */
export async function requireAccess() {
  const user = await currentUser();
  return user;
}

export async function localeFrom(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export function loadCase(slug: string, locale: Locale): { data: CaseContent; locale: Locale } {
  if (!/^[a-z0-9-]+$/.test(slug) || !caseSlugs().includes(slug)) notFound();
  const c = readCase(slug, locale);
  if (!c || c.data.status !== "publicado") notFound();
  return c;
}

export function listCases(locale: Locale): CaseContent[] {
  return caseSlugs()
    .map((s) => readCase(s, locale)?.data)
    .filter((c): c is CaseContent => !!c)
    .sort((a, b) => a.number - b.number);
}

export function loadSolution(slug: string) {
  return readSolutionUnsafe(slug);
}

export function upcoming(): { count: number; numbers: number[] } {
  return readJson("upcoming.json");
}

export function listGames(locale: Locale): GameContent[] {
  const dir = path.join(process.cwd(), "content", "games");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => GameContent.parse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))))
    .filter((g) => g.locale === locale || g.locale === "pt-BR")
    .sort((a, b) => a.title.localeCompare(b.title, locale));
}

/** Itens que contam para o "material revisado". */
export function reviewables(c: CaseContent) {
  return {
    people: c.people.map((p) => p.code),
    evidence: c.evidence.filter((e) => e.kind !== "referencia").map((e) => e.code),
    documents: c.documents.map((d) => d.code),
  };
}
