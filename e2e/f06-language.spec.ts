import { test, expect, buyer, a11y } from "./fixtures";

test.describe("F06 Trocar idioma", () => {
  test("F06-H1 PT → ES na intro, interface em espanhol e aviso de caso sem tradução", async ({ page }) => {
    await buyer(page, "f6h1");
    await page.goto("/pt-BR/casos/a-chave-do-sotao");
    await page.getByRole("link", { name: "ES" }).click();
    await expect(page).toHaveURL(/\/es\/casos\/a-chave-do-sotao/);
    await expect(page.getByRole("button", { name: "Empezar la investigación" })).toBeVisible();
    await expect(page.getByText("Este caso aún no está traducido. Se muestra en portugués.")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await a11y(page, "S05 intro (es)");
  });

  test("F06-E1 o idioma escolhido é lembrado na próxima visita", async ({ page }) => {
    await buyer(page, "f6e1");
    await page.goto("/pt-BR/casos");
    await page.getByRole("link", { name: "ES" }).first().click();
    await expect(page).toHaveURL(/\/es\/casos/);
    await page.goto("/jogos");
    await expect(page).toHaveURL(/\/es\/jogos/);
    await expect(page.getByRole("heading", { level: 1, name: "Juegos para dos y para el grupo" })).toBeVisible();
  });

  test("F06-N1 idioma inexistente: 404", async ({ page }) => {
    await buyer(page, "f6n1");
    const r = await page.goto("/fr/casos");
    expect(r?.status()).toBe(404);
  });
});
