import fs from "node:fs";
import path from "node:path";
import { test, expect, buyer } from "./fixtures";

/**
 * Para CADA caso publicado: abre a intro, começa, e resolve a acusação com o gabarito.
 * Garante que todo caso tem solução, que o gabarito bate com as opções e que nada quebra na tela.
 */
const dir = path.join(process.cwd(), "content", "cases");
const cases = fs.readdirSync(dir).filter((s) => fs.existsSync(path.join(dir, s, "solution.json"))).map((slug) => {
  const c = JSON.parse(fs.readFileSync(path.join(dir, slug, "pt-BR.json"), "utf8"));
  const s = JSON.parse(fs.readFileSync(path.join(dir, slug, "solution.json"), "utf8"));
  const label = (list: { key: string; label: string }[], k: string) => list.find((o) => o.key === k)!.label;
  return {
    slug, title: c.title as string, status: c.status as string,
    who: label(c.accusation.who, s.who), motive: label(c.accusation.motive, s.motive), time: label(c.accusation.time, s.time),
    evidence: (s.evidence.key as string[]).slice(0, s.evidence.minKey).map((k) => label(c.accusation.evidence.options, k)),
    resolutionTitle: s.resolution["pt-BR"].title as string,
  };
}).filter((c) => c.status === "publicado");

test.describe("Todos os casos têm solução", () => {
  for (const c of cases) {
    test(`ALL ${c.slug}: gabarito dá 4 de 4`, async ({ page }) => {
      await buyer(page, `all-${c.slug.slice(0, 12)}`);
      const base = `/pt-BR/casos/${c.slug}`;
      await page.goto(base);
      await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
      await page.getByRole("button", { name: "Quebrar o lacre" }).click();
      await expect(page).toHaveURL(/etapa\/1/);
      await page.goto(`${base}/acusacao`);
      await page.getByRole("button", { name: "Iniciar a acusação" }).click();
      for (const l of [c.who, c.motive, c.time]) {
        await page.getByRole("radio", { name: l, exact: true }).check({ force: true });
        await page.getByRole("button", { name: "Próximo" }).click();
      }
      for (const e of c.evidence) await page.getByRole("checkbox", { name: e, exact: true }).check({ force: true });
      await page.getByRole("button", { name: "Enviar acusação" }).click();
      await expect(page).toHaveURL(/resolucao/);
      await expect(page.getByText("4 de 4", { exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: c.resolutionTitle })).toBeVisible();
    });
  }
});
