import { test, expect, buyer, CASE, a11y, reachStage } from "./fixtures";

test.describe("F02 Investigação livre", () => {
  test("F02-H1 todas as seções livres abrem, com acessibilidade ok", async ({ page }) => {
    await buyer(page, "f2h1");
    for (const [path, heading] of [["dossie", "A Chave do Sótão"], ["cena", "Cena do crime"], ["suspeitos", "Suspeitos"], ["evidencias", "Evidências"], ["documentos", "Documentos"], ["linha-do-tempo", "Linha do tempo"], ["notas", "Caderno do detetive"]] as const) {
      await page.goto(`${CASE}/${path}`);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await a11y(page, path);
    }
    for (const path of ["suspeitos/otavio", "evidencias/xicaras", "documentos/alarme"]) {
      await page.goto(`${CASE}/${path}`);
      await a11y(page, path);
    }
  });

  test("F02-H2 abrir itens aumenta o material consultado e marca como lido", async ({ page }) => {
    await buyer(page, "f2h2");
    await page.goto(`${CASE}/dossie`);
    await expect(page.getByText("0/18 · 0%")).toBeVisible();
    await page.goto(`${CASE}/documentos/alarme`);
    await page.goto(`${CASE}/evidencias/chave-azul`);
    await page.waitForTimeout(800);
    await page.goto(`${CASE}/dossie`);
    await expect(page.getByText("2/18 · 11%")).toBeVisible();
    await page.goto(`${CASE}/documentos`);
    await expect(page.getByRole("link", { name: /Registro da central de alarme/ })).toContainText("");
    await expect(page.getByRole("link", { name: /Registro da central de alarme/ }).getByText("lido", { exact: true })).toBeAttached();
  });

  test("F02-E1 marcadores da cena: indício abre a evidência, referência mostra o texto", async ({ page }) => {
    await buyer(page, "f2e1");
    await page.goto(`${CASE}/cena`);
    await page.getByRole("button", { name: /Referência A/ }).click();
    await expect(page.getByText("Corrimão firme, nenhum degrau quebrado ou solto.", { exact: false })).toBeVisible();
    await page.getByRole("link", { name: /Indício 3/ }).click();
    await expect(page).toHaveURL(/evidencias\/xicaras/);
  });

  test("F02-E2 zoom da evidência abre e fecha com Esc", async ({ page }) => {
    await buyer(page, "f2e2");
    await page.goto(`${CASE}/evidencias/xicaras`);
    await page.getByRole("button", { name: /Ampliar foto: Duas xícaras/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("F02-N1 evidência, suspeito ou documento inexistente: 404", async ({ page }) => {
    await buyer(page, "f2n1");
    for (const p of ["evidencias/nada", "suspeitos/nada", "documentos/nada", "etapa/9", "etapa/abc"]) {
      const r = await page.goto(`${CASE}/${p}`);
      expect(r?.status(), p).toBe(404);
    }
  });

  test("F02-E3 início destaca Casos e leva a continuar de onde parou", async ({ page }) => {
    await buyer(page, "f2e3");
    await page.goto("/pt-BR/inicio");
    await expect(page.getByRole("heading", { level: 2, name: /caso\(s\) para resolver/ })).toBeVisible();
    await reachStage(page, 2);
    await page.goto("/pt-BR/inicio");
    await page.getByRole("link", { name: "Continuar na etapa 2 de 7" }).click();
    await expect(page).toHaveURL(/etapa\/2$/);
    await a11y(page, "S00 início");
  });
});
