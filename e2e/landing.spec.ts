import { test, expect, a11y } from "./fixtures";

test.describe("Página de venda", () => {
  test("L-H1 raiz abre a página de venda, com preço do banco, CTA para a compra e acessibilidade ok", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt-BR$/);
    await expect(page).toHaveTitle("Lacre · casos para resolver com provas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Casos para resolver de verdade");
    await expect(page.getByText("R$ 47,90")).toBeVisible();
    await a11y(page, "página de venda");
    await page.getByRole("link", { name: /Liberar todos os casos/ }).first().click();
    await expect(page).toHaveURL(/\/pt-BR\/(comprar|entrar)/);
  });

  test("L-N1 sem prova social inventada nem promessa de função que não existe", async ({ page }) => {
    await page.goto("/pt-BR");
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/★|estrelas|avalia[cç][oõ]es|usu[aá]rios satisfeitos|\+\s?\d+\s?mil|milhares de/i);
    expect(text).not.toMatch(/primeiro caso (é )?(gr[aá]tis|por nossa conta)/i); // só quando o caso grátis existir
  });

  test("L-E1 versão em espanhol não promete casos em espanhol", async ({ page }) => {
    await page.goto("/es");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Casos para resolver de verdad");
    await expect(page.getByText(/Los casos se escriben en portugués/)).toBeVisible();
  });
});

test("L-H2 termos e privacidade no rodapé, acessíveis", async ({ page }) => {
  await page.goto("/pt-BR");
  await page.getByRole("link", { name: "Termos de uso" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Termos de uso" })).toBeVisible();
  await expect(page.getByText(/Reembolso/).first()).toBeVisible();
  await a11y(page, "termos");
  await page.getByRole("link", { name: "Privacidade" }).click();
  await expect(page.getByText(/Vercel Analytics/)).toBeVisible();
});
