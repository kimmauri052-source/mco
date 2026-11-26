import { test, expect, buyer, CASE } from "./fixtures";

test.describe("F04 Cruzar horários", () => {
  test("F04-H1 filtro por pessoa e faixa; fonte abre o documento", async ({ page }) => {
    await buyer(page, "f4h1");
    await page.goto(`${CASE}/linha-do-tempo`);
    await page.getByRole("link", { name: "Otávio", exact: true }).click();
    await expect(page).toHaveURL(/pessoa=otavio/);
    await page.getByRole("link", { name: "22:00 – 23:00" }).click();
    await expect(page).toHaveURL(/pessoa=otavio&faixa=janela/);
    await expect(page.locator("time")).toHaveText(["22:31", "22:53"]);
    await page.getByRole("link", { name: "DOC-03" }).first().click();
    await expect(page).toHaveURL(/documentos\/alarme/);
  });

  test("F04-E1 filtro sem resultados mostra estado vazio e Limpar", async ({ page }) => {
    await buyer(page, "f4e1");
    await page.goto(`${CASE}/linha-do-tempo?pessoa=ninguem`); // nenhuma combinação dos filtros reais fica vazia neste caso
    await expect(page.getByText("Nada nessa combinação. Tente outra pessoa ou outro horário.")).toBeVisible();
    await page.getByRole("link", { name: "Limpar filtros" }).click();
    await expect(page.locator("time").first()).toHaveText("15:31");
  });
});

test.describe("F04 fuso horário", () => {
  test.use({ timezoneId: "Asia/Tokyo" });
  test("F04-E2 em outro fuso, os horários da história não mudam", async ({ page }) => {
    await buyer(page, "f4e2");
    await page.goto(`${CASE}/linha-do-tempo`);
    await expect(page.getByText("22:31", { exact: true })).toBeVisible();
    await expect(page.getByText("sábado, 14 de setembro", { exact: true })).toBeVisible();
  });
});
