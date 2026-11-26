import { test, expect, login, uniqueEmail, grantAccess, a11y, CASE } from "./fixtures";

test.describe("F07 Entrar e sair", () => {
  test("F07-H1 sem login vai para Entrar e volta para onde ia", async ({ page }) => {
    const email = uniqueEmail("f7h1"); await grantAccess(email);
    await page.goto(`${CASE}/suspeitos`);
    await expect(page).toHaveURL(/\/pt-BR\/entrar\?next=/);
    await a11y(page, "S20 entrar");
    await page.getByLabel("E-mail").fill(email);
    await page.getByRole("button", { name: "Receber link de acesso" }).click();
    await expect(page).toHaveURL(new RegExp(`${CASE}/suspeitos$`));
  });

  test("F07-N1 e-mail inválido e vazio mostram erro", async ({ page }) => {
    await page.goto("/pt-BR/entrar");
    await page.getByRole("button", { name: "Receber link de acesso" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Confira o e-mail digitado." })).toBeVisible();
    await page.getByLabel("E-mail").fill("sem-arroba");
    await page.getByRole("button", { name: "Receber link de acesso" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Confira o e-mail digitado." })).toBeVisible();
  });

  test("F07-N2 destino externo no ?next= é ignorado (sem redirecionamento aberto)", async ({ page }) => {
    const email = uniqueEmail("f7n2"); await grantAccess(email);
    await login(page, email, "/pt-BR/entrar?next=//exemplo.com/roubo");
    expect(new URL(page.url()).host).toBe("localhost:3100");
    await expect(page).toHaveURL(/\/pt-BR\/inicio$/);
  });

  test("F07-N3 limite: a 4ª tentativa com o mesmo e-mail em 10 min é bloqueada", async ({ browser }) => {
    const email = uniqueEmail("f7n3");
    for (let i = 0; i < 3; i++) {
      const p = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${i}` } });
      await login(p, email);
      await p.close();
    }
    const p = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.9" } });
    await p.goto("/pt-BR/entrar");
    await p.getByLabel("E-mail").fill(email);
    await p.getByRole("button", { name: "Receber link de acesso" }).click();
    await expect(p.getByRole("alert").filter({ hasText: "Muitas tentativas. Espere alguns minutos." })).toBeVisible();
    await p.close();
  });

  test("F07-E1 rede compartilhada: 12 pessoas no mesmo IP conseguem entrar (BUG-001)", async ({ browser }) => {
    for (let i = 0; i < 12; i++) {
      const p = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": "203.0.113.7" } });
      const email = uniqueEmail(`f7e1-${i}`); await grantAccess(email);
      await login(p, email);
      await expect(p, `pessoa ${i + 1}`).toHaveURL(/\/inicio$/);
      await p.close();
    }
  });

  test("F07-N4 cookie de sessão adulterado conta como deslogado", async ({ page, context }) => {
    const email = uniqueEmail("f7n4"); await grantAccess(email);
    await login(page, email);
    const [c] = (await context.cookies()).filter((x) => x.name === "dev_session");
    const [v, sig] = c.value.split(".");
    const forged = Buffer.from(JSON.stringify({ id: "00000000-0000-0000-0000-000000000000", email: "outro@x.com" })).toString("base64url");
    await context.addCookies([{ ...c, value: `${forged}.${sig}` }]);
    await page.goto("/pt-BR/casos");
    await expect(page).toHaveURL(/entrar/);
    expect(v).toBeTruthy();
  });

  test("F07-H2 sair encerra a sessão", async ({ page }) => {
    const email = uniqueEmail("f7h2"); await grantAccess(email);
    await login(page, email);
    await page.goto("/pt-BR/conta");
    await page.getByRole("button", { name: "Sair", exact: true }).click();
    await expect(page).toHaveURL(/entrar/);
    await page.goto("/pt-BR/casos");
    await expect(page).toHaveURL(/entrar/);
  });
});
