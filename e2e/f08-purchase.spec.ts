import { test, expect, login, uniqueEmail, stripeEvent, checkoutSession, sql, a11y, CASE, stripeCalls } from "./fixtures";

test.describe("F08 Comprar acesso", () => {
  test("F08-H1 sem compra → página de compra; webhook pago libera; reembolso revoga", async ({ page, baseURL }) => {
    const email = uniqueEmail("f8h1");
    await login(page, email);
    await expect(page).toHaveURL(/\/comprar$/);
    await a11y(page, "S22 comprar");
    await expect(page.getByText("R$ 47,90")).toBeVisible();
    const id = `cs_f8h1_${Date.now()}`;
    expect((await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true))).status).toBe(200);
    await page.goto(CASE);
    await expect(page.getByRole("button", { name: "Começar investigação" })).toBeVisible();
    expect((await stripeEvent(baseURL!, "charge.refunded", { id: `ch_${id}`, object: "charge", refunded: true, payment_intent: `pi_${id}` })).status).toBe(200);
    await page.goto(CASE);
    await expect(page).toHaveURL(/\/comprar$/);
  });

  test("F08-H2 comprou antes de ter conta: o primeiro login liga a compra", async ({ page, baseURL }) => {
    const email = uniqueEmail("f8h2");
    await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, `cs_f8h2_${Date.now()}`, true));
    await login(page, email);
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/pt-BR/conta");
    await expect(page.getByText("Acesso ativo")).toBeVisible();
    await expect(page.getByText("Pago", { exact: true })).toBeVisible();
    await a11y(page, "S21 conta");
  });

  test("F08-E1 Pix pendente não libera; confirmação depois libera", async ({ page, baseURL }) => {
    const email = uniqueEmail("f8e1");
    const id = `cs_f8e1_${Date.now()}`;
    await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, false));
    await login(page, email);
    await expect(page).toHaveURL(/\/comprar$/);
    await stripeEvent(baseURL!, "checkout.session.async_payment_succeeded", checkoutSession(email, id, true));
    await page.goto("/pt-BR/casos");
    await expect(page.getByRole("heading", { level: 1, name: "Casos para resolver" })).toBeVisible();
  });

  test("F08-E2 o mesmo evento duas vezes não duplica a compra", async ({ baseURL }) => {
    const email = uniqueEmail("f8e2");
    const id = `cs_f8e2_${Date.now()}`, evt = `evt_f8e2_${Date.now()}`;
    const r1 = await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true), evt);
    const r2 = await stripeEvent(baseURL!, "checkout.session.completed", checkoutSession(email, id, true), evt);
    expect([r1.status, r2.status]).toEqual([200, 200]);
    expect((await r2.json()).result).toBe("duplicate");
    const [{ n }] = await sql`select count(*)::int as n from purchases where provider_ref = ${id}`;
    expect(n).toBe(1);
  });

  test("F08-N1 webhook sem assinatura válida é recusado", async ({ baseURL }) => {
    const r = await fetch(`${baseURL}/api/webhooks/stripe`, { method: "POST", headers: { "stripe-signature": "t=1,v1=abc" }, body: "{}" });
    expect(r.status).toBe(400);
  });

  test("F08-H3 Comprar abre o Stripe Checkout com o preço do banco", async ({ page }) => {
    const email = uniqueEmail("f8h3");
    await login(page, email);
    await page.getByRole("button", { name: "Comprar com segurança" }).click();
    await expect(page).toHaveURL(/localhost:12111\/checkout-simulado/);
    const [call] = await stripeCalls((c) => c.path === "/v1/checkout/sessions" && c.body.customer_email === email);
    expect(call.body["line_items[0][price_data][unit_amount]"]).toBe("4790");
    expect(call.body["line_items[0][price_data][currency]"]).toBe("brl");
    expect(call.body["metadata[product_code]"]).toBe("acesso-vitalicio");
  });

  test("F08-N3 cancelar no Stripe volta para a compra com aviso", async ({ page }) => {
    await page.goto("/pt-BR/comprar?cancelado=1");
    await expect(page.getByText("Pagamento cancelado. Nada foi cobrado.")).toBeVisible();
  });
});
