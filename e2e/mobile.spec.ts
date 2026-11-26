import { test, expect, buyer, CASE, a11y } from "./fixtures";

test.describe("Celular (Pixel 7)", () => {
  test("M-H1 telas principais sem rolagem horizontal e com acessibilidade ok", async ({ page }) => {
    await buyer(page, "mob");
    for (const p of ["/pt-BR/inicio", "/pt-BR/casos", CASE, `${CASE}/dossie`, `${CASE}/cena`, `${CASE}/linha-do-tempo`, `${CASE}/suspeitos/bruno`, `${CASE}/documentos/alarme`, "/pt-BR/jogos", "/pt-BR/conta"]) {
      await page.goto(p);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(w, `largura em ${p}`).toBeLessThanOrEqual(page.viewportSize()!.width);
      await a11y(page, `mobile ${p}`);
    }
  });

  test("M-H2 barra inferior navega entre as seções", async ({ page }) => {
    await buyer(page, "mob2");
    await page.goto("/pt-BR/inicio");
    await page.getByRole("navigation", { name: "Navegação principal" }).last().getByRole("link", { name: "Jogos" }).click();
    await expect(page).toHaveURL(/\/jogos$/);
  });
});

test("M-H3 página de venda no celular sem rolagem horizontal", async ({ page }) => {
  await page.goto("/pt-BR");
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(w).toBeLessThanOrEqual(page.viewportSize()!.width);
});
