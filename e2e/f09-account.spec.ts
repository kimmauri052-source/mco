import { test, expect, login, uniqueEmail, grantAccess, sql, CASE } from "./fixtures";

test.describe("F09 Conta", () => {
  test("F09-H1 excluir conta: exige o e-mail certo e apaga os dados", async ({ page }) => {
    const email = uniqueEmail("f9h1"); await grantAccess(email);
    await login(page, email);
    await page.goto(`${CASE}/notas`);
    await page.getByRole("main").getByRole("textbox").fill("dados pessoais");
    await expect(page.getByRole("main").getByText(/Salvo às/)).toBeVisible();
    await page.goto("/pt-BR/conta");
    await page.getByLabel(/Para confirmar/).fill("outro@teste.local");
    await page.getByRole("button", { name: "Excluir minha conta" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "O e-mail não confere." })).toBeVisible();
    await page.getByLabel(/Para confirmar/).fill(email.toUpperCase());
    await page.getByRole("button", { name: "Excluir minha conta" }).click();
    await expect(page).toHaveURL(/entrar\?excluida=1/);
    await expect(page.getByText("Sua conta foi excluída.")).toBeVisible();
    const [{ n }] = await sql`select count(*)::int as n from auth.users where email = ${email}`;
    const [{ notes }] = await sql`select count(*)::int as notes from case_notes where body = 'dados pessoais'`;
    expect([n, notes]).toEqual([0, 0]);
  });

  test("F09-H2 limpeza agendada exige o segredo", async ({ baseURL }) => {
    expect((await fetch(`${baseURL}/api/cron/cleanup`)).status).toBe(401);
    expect((await fetch(`${baseURL}/api/cron/cleanup`, { headers: { authorization: "Bearer errado" } })).status).toBe(401);
    expect((await fetch(`${baseURL}/api/cron/cleanup`, { headers: { authorization: "Bearer e2e-cron" } })).status).toBe(200);
  });
});
