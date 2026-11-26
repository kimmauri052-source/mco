import { test, expect, buyer, CASE, sql, login, uniqueEmail, grantAccess } from "./fixtures";

test.describe("F03 Anotar a partir de uma pista", () => {
  test("F03-H1 Anotar cola a referência, o texto é salvo e volta depois de recarregar", async ({ page }) => {
    await buyer(page, "f3h1");
    await page.goto(`${CASE}/suspeitos/lucia`);
    await page.getByRole("button", { name: "Anotar" }).click();
    await page.keyboard.type("álibi de ônibus");
    await expect(page.getByRole("dialog").getByText(/Salvo às/)).toBeVisible();
    await page.reload();
    await page.goto(`${CASE}/notas`);
    await expect(page.getByRole("main").getByRole("textbox", { name: "Notas do caso" })).toHaveValue("[INT-01] álibi de ônibus");
  });

  test("F03-E1 emoji, acentos e texto longo (50 mil caracteres)", async ({ page }) => {
    const email = await buyer(page, "f3e1");
    await page.goto(`${CASE}/notas`);
    const box = page.getByRole("main").getByRole("textbox", { name: "Notas do caso" });
    let text = "Àção — “aspas” ñ 日本 🔍 ".repeat(2600).slice(0, 50000);
    if (/[\uD800-\uDBFF]$/.test(text)) text = text.slice(0, -1); // não partir emoji ao meio
    text = text.padEnd(50000, ".");
    expect(text.length).toBe(50000);
    await box.fill(text);
    await expect(page.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    const [r] = await sql`select body from case_notes n join auth.users u on u.id = n.user_id where u.email = ${email}`;
    expect(r.body).toBe(text); // JS e Postgres contam emoji diferente; comparamos o texto
    await box.press("End"); await page.keyboard.type("x");
    await expect(box).toHaveValue(text); // maxLength impede passar de 50 mil
  });

  test("F03-E2 Apagar notas pede confirmação e esvazia", async ({ page }) => {
    await buyer(page, "f3e2");
    await page.goto(`${CASE}/notas`);
    const box = page.getByRole("main").getByRole("textbox", { name: "Notas do caso" });
    await box.fill("vai sumir");
    await expect(page.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    await page.getByRole("main").getByRole("button", { name: "Apagar notas" }).click();
    await expect(box).toHaveValue("");
    await page.reload();
    await expect(page.getByRole("main").getByRole("textbox", { name: "Notas do caso" })).toHaveValue("");
  });

  test("F03-E5 digitar e recarregar na hora não perde o texto (BUG-005)", async ({ page }) => {
    await buyer(page, "f3e5");
    await page.goto(`${CASE}/notas`);
    await page.getByRole("main").getByRole("textbox").fill("última pista antes de fechar");
    await page.reload(); // antes do salvamento automático (800 ms)
    await expect(page.getByRole("main").getByRole("textbox")).toHaveValue("última pista antes de fechar");
  });

  test("F03-E6 sem internet: avisa, e 'tentar de novo' salva quando a conexão volta", async ({ page, context }) => {
    await buyer(page, "f3e6");
    await page.goto(`${CASE}/notas`);
    await context.setOffline(true);
    await page.getByRole("main").getByRole("textbox").fill("escrito no túnel");
    const retry = page.getByRole("main").getByRole("button", { name: "Não foi possível salvar. Tentar de novo" });
    await expect(retry).toBeVisible();
    await context.setOffline(false);
    await retry.click();
    await expect(page.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    await page.reload();
    await expect(page.getByRole("main").getByRole("textbox")).toHaveValue("escrito no túnel");
  });

  test("F03-E3 duas abas: a última gravação vale", async ({ page, context }) => {
    await buyer(page, "f3e3");
    const tab2 = await context.newPage();
    await page.goto(`${CASE}/notas`); await tab2.goto(`${CASE}/notas`);
    await page.getByRole("main").getByRole("textbox").fill("aba 1");
    await expect(page.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    await tab2.getByRole("main").getByRole("textbox").fill("aba 2");
    await expect(tab2.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    await page.reload();
    await expect(page.getByRole("main").getByRole("textbox")).toHaveValue("aba 2");
  });

  test("F03-E4 notas de um usuário são invisíveis para outro", async ({ page, browser }) => {
    await buyer(page, "f3e4a");
    await page.goto(`${CASE}/notas`);
    await page.getByRole("main").getByRole("textbox").fill("segredo");
    await expect(page.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    const other = await browser.newPage();
    const b = uniqueEmail("f3e4b"); await grantAccess(b); await login(other, b);
    await other.goto(`${CASE}/notas`);
    await expect(other.getByRole("main").getByRole("textbox")).toHaveValue("");
    await other.close();
  });
});
