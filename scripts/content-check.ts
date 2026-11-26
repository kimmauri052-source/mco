// Valida todo o conteúdo: schema Zod + referências cruzadas + gabarito. Sai com 1 se houver erro.
import fs from "node:fs";
import path from "node:path";
import { CaseContent, Solution, crossCheck } from "../src/lib/content-schema";
import { CONTENT_DIR, caseSlugs, LOCALES } from "../src/lib/content-fs";
import { GameContent } from "../src/lib/game-schema";

let failed = 0;
const fail = (where: string, msg: string) => { failed++; console.error(`✗ ${where}: ${msg}`); };

for (const slug of caseSlugs()) {
  const dir = path.join(CONTENT_DIR, "cases", slug);
  let solution: Solution | undefined;
  try { solution = Solution.parse(JSON.parse(fs.readFileSync(path.join(dir, "solution.json"), "utf8"))); }
  catch (e) { fail(`${slug}/solution.json`, String(e)); }
  let found = 0;
  for (const locale of LOCALES) {
    const file = path.join(dir, `${locale}.json`);
    if (!fs.existsSync(file)) continue;
    found++;
    const parsed = CaseContent.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
    if (!parsed.success) { fail(`${slug}/${locale}.json`, parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")); continue; }
    if (parsed.data.slug !== slug) fail(`${slug}/${locale}.json`, `slug "${parsed.data.slug}" diferente da pasta`);
    for (const e of crossCheck(parsed.data, solution, locale)) fail(`${slug}/${locale}.json`, e);
    for (const img of [parsed.data.cover, parsed.data.scene.image, parsed.data.victim.photo, ...parsed.data.people.map((p) => p.photo), ...parsed.data.evidence.flatMap((e) => e.image ? [e.image] : [])])
      if (!fs.existsSync(path.join(process.cwd(), "public", img))) fail(`${slug}/${locale}.json`, `imagem não encontrada: public${img}`);
    console.log(`✓ ${slug}/${locale}.json`);
  }
  if (!found) fail(slug, "nenhum arquivo de idioma");
}

const gamesDir = path.join(CONTENT_DIR, "games");
for (const f of fs.readdirSync(gamesDir).filter((f) => f.endsWith(".json"))) {
  const r = GameContent.safeParse(JSON.parse(fs.readFileSync(path.join(gamesDir, f), "utf8")));
  if (!r.success) fail(`games/${f}`, r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  else console.log(`✓ games/${f}`);
}

if (failed) { console.error(`\n${failed} erro(s) no conteúdo.`); process.exit(1); }
console.log("\nConteúdo ok.");
