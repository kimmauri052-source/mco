import { test as base, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import Stripe from "stripe";
import postgres from "postgres";

export const sql = postgres(process.env.DATABASE_URL ?? "postgres://postgres@localhost:5499/clube", { prepare: false, max: 2, onnotice: () => {} });
export const CASE = "/pt-BR/casos/a-chave-do-sotao";

let seq = 0;
/** E-mail único por teste, para os testes rodarem em paralelo sem se misturar. */
export const uniqueEmail = (tag: string) => `${tag}.${process.pid}.${Date.now()}.${seq++}@teste.local`;

/** Entra pelo formulário de login (modo dev: sem e-mail de verdade). */
export async function login(page: Page, email: string, path = "/pt-BR/entrar") {
  await page.goto(path);
  await page.getByLabel("E-mail").fill(email);
  await page.getByRole("button", { name: "Receber link de acesso" }).click();
  await page.waitForURL((u) => !u.pathname.endsWith("/entrar"));
}

/** Dá acesso pago direto no banco (atalho para testes que não são de pagamento). */
export async function grantAccess(email: string) {
  await sql`insert into auth.users (email) values (${email}) on conflict (email) do nothing`;
  await sql`insert into entitlements (user_id, product_id) select u.id, p.id from auth.users u, products p where u.email = ${email} and p.code = 'acesso-vitalicio' on conflict do nothing`;
}

/** Usuário novo, com acesso, já logado. */
export async function buyer(page: Page, tag = "user") {
  const email = uniqueEmail(tag);
  await grantAccess(email);
  await login(page, email);
  return email;
}

/** Envia um evento do Stripe assinado ao webhook. */
export async function stripeEvent(baseURL: string, type: string, object: Record<string, unknown>, id = `evt_${Date.now()}_${seq++}`) {
  const payload = JSON.stringify({ id, object: "event", type, created: Math.floor(Date.now() / 1000), livemode: false, data: { object } });
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! });
  return fetch(`${baseURL}/api/webhooks/stripe`, { method: "POST", headers: { "stripe-signature": header, "content-type": "application/json" }, body: payload });
}
export const checkoutSession = (email: string, id: string, paid: boolean, pi = `pi_${id}`) => ({
  id, object: "checkout.session", payment_status: paid ? "paid" : "unpaid", customer_details: { email }, amount_total: 4790, currency: "brl",
  payment_intent: pi, metadata: { product_code: "acesso-vitalicio", locale: "pt-BR" }, client_reference_id: null,
});

/** Começa o caso e avança até a etapa n pelo botão principal. */
export async function reachStage(page: Page, n: number) {
  await page.goto(CASE);
  await page.getByRole("button", { name: /Começar investigação|Retomar na etapa/ }).click();
  await page.waitForURL(/etapa\/\d/);
  for (let i = 1; i < n; i++) {
    await page.getByRole("button", { name: /Próxima etapa/ }).click();
    await page.waitForURL(new RegExp(`etapa/${i + 1}`));
  }
}

/** Responde a acusação pelo assistente. */
export async function accuse(page: Page, a: { who: string; motive: string; time: string; evidence: string[] }) {
  await page.goto(`${CASE}/acusacao`);
  await page.getByRole("button", { name: "Iniciar a acusação" }).click();
  for (const label of [a.who, a.motive, a.time]) {
    await page.getByRole("radio", { name: label }).check({ force: true });
    await page.getByRole("button", { name: "Próximo" }).click();
  }
  for (const e of a.evidence) await page.getByRole("checkbox", { name: e }).check({ force: true });
}
export const RIGHT = {
  who: "Otávio Bastos", motive: "Impedir a doação que cancelaria a venda da casa", time: "Por volta das 22:40",
  evidence: ["Alarme desarmado com o código de Otávio às 22:31 e rearmado às 22:53", "Carro de Otávio no pedágio às 21:58 e às 23:41", "A ligação das 23:20 caiu na secretária eletrônica, sem fala"],
};

/** Varredura de acessibilidade (WCAG 2.2 A/AA). */
export async function a11y(page: Page, name: string, opts: { disable?: string[] } = {}) {
  let b = new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
  if (opts.disable?.length) b = b.disableRules(opts.disable);
  const r = await b.analyze();
  const v = r.violations.map((x) => `${x.id} (${x.impact}): ${x.nodes.length}× ${x.nodes[0]?.target.join(" ")} — ${x.help}`);
  expect(v, `acessibilidade em ${name}`).toEqual([]);
}

/** Todo teste falha se houver erro de console, erro de página ou resposta 5xx. */
export const test = base.extend<{ guard: void }>({
  guard: [async ({ page }, use) => {
    // cada teste simula um visitante com IP próprio (os limites por IP valem por pessoa, não pela máquina de teste)
    await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${seq % 250}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
    const problems: string[] = [];
    page.on("console", (m) => { if (m.type() === "error" && !/status of 404|ERR_INTERNET_DISCONNECTED/.test(m.text())) problems.push(`console: ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("response", (r) => { if (r.status() >= 500) problems.push(`${r.status()} em ${r.url()}`); });
    page.on("dialog", (d) => d.accept());
    await use();
    expect(problems, "erros durante o teste").toEqual([]);
  }, { auto: true }],
});
export { expect };

/** Chamadas que o app fez ao Stripe simulado (e2e/stripe-mock.mjs). */
export async function stripeCalls(filter: (c: { method: string; path: string; body: Record<string, string>; idempotencyKey: string | null }) => boolean) {
  const all = (await (await fetch("http://localhost:12111/__calls")).json()) as { method: string; path: string; body: Record<string, string>; idempotencyKey: string | null }[];
  return all.filter(filter);
}
