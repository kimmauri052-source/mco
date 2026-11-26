import { test, expect, login, uniqueEmail, grantAccess, sql, CASE, stripeEvent, checkoutSession, stripeCalls } from "./fixtures";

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

  test("F09-H3 reembolso em um clique dentro de 7 dias revoga o acesso", async ({ page, baseURL }) => {
    const email = uniqueEmail("f9h3"), id = `cs_f9h3_${Date.now()}`;
    await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true));
    await login(page, email);
    await page.goto("/pt-BR/conta");
    await expect(page.getByText(/Reembolso até/)).toBeVisible();
    await page.getByRole("button", { name: "Pedir reembolso" }).click();
    await expect(page.getByText(/Reembolso pedido/)).toBeVisible();
    const calls = await stripeCalls((c) => c.path === "/v1/refunds" && c.body.payment_intent === `pi_${id}`);
    expect(calls).toHaveLength(1);
    expect(calls[0].idempotencyKey).toMatch(/^refund-/);
    await page.goto(CASE);
    await expect(page).toHaveURL(/\/comprar$/);
    // o webhook do Stripe chegando depois não reabre nem duplica nada
    await stripeEvent(baseURL!, "charge.refunded", { id: `ch_${id}`, object: "charge", refunded: true, payment_intent: `pi_${id}` });
    const [{ status }] = await sql`select status from purchases where provider_ref = ${id}`;
    expect(status).toBe("refunded");
  });

  test("F09-E1 clique duplo em Pedir reembolso usa a mesma chave de idempotência", async ({ page, baseURL }) => {
    const email = uniqueEmail("f9e1"), id = `cs_f9e1_${Date.now()}`;
    await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true));
    await login(page, email);
    await page.goto("/pt-BR/conta");
    await page.getByRole("button", { name: "Pedir reembolso" }).dblclick();
    await expect(page.getByText(/Reembolso pedido/)).toBeVisible();
    const calls = await stripeCalls((c) => c.path === "/v1/refunds" && c.body.payment_intent === `pi_${id}`);
    expect(new Set(calls.map((c) => c.idempotencyKey)).size).toBe(1);
  });

  test("F09-N1 depois de 7 dias não há botão de reembolso", async ({ page, baseURL }) => {
    const email = uniqueEmail("f9n1"), id = `cs_f9n1_${Date.now()}`;
    await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true));
    await sql`update purchases set created_at = now() - interval '8 days' where provider_ref = ${id}`;
    await login(page, email);
    await page.goto("/pt-BR/conta");
    await expect(page.getByText("Pago", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pedir reembolso" })).toHaveCount(0);
  });

  test("F09-N2 Stripe recusa o reembolso: aviso, e o acesso continua", async ({ page, baseURL }) => {
    const email = uniqueEmail("f9n2"), id = `cs_f9n2_${Date.now()}`;
    await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true, `pi_falha_${id}`));
    await login(page, email);
    await page.goto("/pt-BR/conta");
    await page.getByRole("button", { name: "Pedir reembolso" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Não foi possível pedir o reembolso" })).toBeVisible();
    await page.goto(CASE);
    await expect(page.getByRole("button", { name: "Quebrar o lacre" })).toBeVisible();
  });
});

test("F09-H4 saúde do app para monitores: 200 com o banco no ar", async ({ baseURL }) => {
  const r = await fetch(`${baseURL}/api/health`);
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual({ ok: true, db: "up" });
});
