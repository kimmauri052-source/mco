import { test, expect, buyer, a11y, login, uniqueEmail, grantAccess } from "./fixtures";

test.describe("F05 Jogar um jogo", () => {
  test("F05-H1 filtros, estado vazio e cartas", async ({ page }) => {
    await buyer(page, "f5h1");
    await page.goto("/pt-BR/jogos");
    await a11y(page, "S02 jogos");
    await page.getByRole("link", { name: "Em grupo" }).click();
    await expect(page.getByRole("heading", { name: "Quem Aqui…?" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Conversa de Madrugada" })).toHaveCount(0);
    await page.getByRole("link", { name: "+18" }).click();
    await expect(page.getByText("Nenhum jogo nessa categoria por enquanto.")).toBeVisible();
    await page.goto("/pt-BR/jogos/quem-aqui");
    await a11y(page, "S12 jogo");
    await expect(page.getByText("Carta 1 de 10")).toBeVisible();
    await page.getByRole("button", { name: "Próxima carta" }).click();
    await expect(page.getByText("Carta 2 de 10")).toBeVisible();
  });

  test("F05-H2 quiz e checklist ficam salvos na conta", async ({ page }) => {
    await buyer(page, "f5h2");
    await page.goto("/pt-BR/jogos/quiz-do-casal");
    const first = page.getByLabel(/1\. Comida/);
    await first.fill("feijoada");
    await first.blur();
    await expect(page.getByText("Salvo", { exact: true })).toBeVisible();
    await page.goto("/pt-BR/jogos/plano-de-encontros");
    await page.getByRole("checkbox", { name: /Piquenique/ }).check({ force: true });
    await expect(page.getByText("1 de 20 feitas")).toBeVisible();
    await page.waitForTimeout(600);
    await page.reload();
    await expect(page.getByRole("checkbox", { name: /Piquenique/ })).toBeChecked();
    await page.goto("/pt-BR/jogos/quiz-do-casal");
    await expect(page.getByLabel(/1\. Comida/)).toHaveValue("feijoada");
  });

  test("F05-E1 respostas de um usuário não aparecem para outro", async ({ page, browser }) => {
    await buyer(page, "f5e1a");
    await page.goto("/pt-BR/jogos/quiz-do-casal");
    await page.getByLabel(/1\. Comida/).fill("lasanha"); await page.getByLabel(/1\. Comida/).blur();
    await expect(page.getByText("Salvo", { exact: true })).toBeVisible();
    const other = await browser.newPage();
    const b = uniqueEmail("f5e1b"); await grantAccess(b); await login(other, b);
    await other.goto("/pt-BR/jogos/quiz-do-casal");
    await expect(other.getByLabel(/1\. Comida/)).toHaveValue("");
    await other.close();
  });
});
