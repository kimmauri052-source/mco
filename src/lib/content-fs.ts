import fs from "node:fs";
import path from "node:path";
import { CaseContent, Solution, crossCheck } from "./content-schema";

export const CONTENT_DIR = path.join(process.cwd(), "content");
import { LOCALES, DEFAULT_LOCALE, type Locale } from "./locales";
export { LOCALES, DEFAULT_LOCALE, type Locale };

export function caseSlugs(): string[] {
  const dir = path.join(CONTENT_DIR, "cases");
  return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
}

/** Lê o caso no idioma pedido; se não houver tradução, cai no idioma padrão. */
export function readCase(slug: string, locale: Locale): { data: CaseContent; locale: Locale } | null {
  for (const l of [locale, DEFAULT_LOCALE] as Locale[]) {
    const file = path.join(CONTENT_DIR, "cases", slug, `${l}.json`);
    if (fs.existsSync(file)) return { data: CaseContent.parse(JSON.parse(fs.readFileSync(file, "utf8"))), locale: l };
  }
  return null;
}

export function readSolutionUnsafe(slug: string): Solution {
  const file = path.join(CONTENT_DIR, "cases", slug, "solution.json");
  return Solution.parse(JSON.parse(fs.readFileSync(file, "utf8")));
}

export function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), "utf8")) as T;
}

export { crossCheck };
