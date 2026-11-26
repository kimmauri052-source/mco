// Envia eventos do Stripe ASSINADOS para o webhook local e confere o efeito no banco.
// Precisa do servidor rodando com o mesmo STRIPE_WEBHOOK_SECRET e do banco local.
// Uso: STRIPE_WEBHOOK_SECRET=whsec_... DATABASE_URL=... BASE_URL=http://localhost:3000 npm run test:webhook
import Stripe from "stripe";
import postgres from "postgres";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const secret = process.env.STRIPE_WEBHOOK_SECRET!;
const sql = postgres(process.env.DATABASE_URL!, { prepare: false, onnotice: () => {} });
let fails = 0;
const ok = (c: boolean, m: string) => { console.log(`${c ? "✓" : "✗"} ${m}`); if (!c) fails++; };
let n = 0;

async function send(type: string, object: Record<string, unknown>, opts: { id?: string; badSig?: boolean } = {}) {
  const event = { id: opts.id ?? `evt_test_${Date.now()}_${n++}`, object: "event", type, api_version: "2024-06-20", created: Math.floor(Date.now() / 1000), livemode: false, data: { object } };
  const payload = JSON.stringify(event);
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: opts.badSig ? "whsec_errado" : secret });
  const res = await fetch(`${BASE}/api/webhooks/stripe`, { method: "POST", headers: { "stripe-signature": header, "content-type": "application/json" }, body: payload });
  return { status: res.status, body: (await res.json().catch(() => ({}))) as { result?: string }, id: event.id };
}
const session = (email: string, id: string, paid: boolean, pi: string) => ({
  id, object: "checkout.session", payment_status: paid ? "paid" : "unpaid", customer_details: { email }, customer_email: email,
  amount_total: 4790, currency: "brl", payment_intent: pi, metadata: { product_code: "acesso-vitalicio", locale: "pt-BR" }, client_reference_id: null,
});
const access = async (email: string) => (await sql`select count(*)::int as n from entitlements e join auth.users u on u.id = e.user_id where u.email = ${email} and e.status = 'active'`)[0].n > 0;
const purchase = async (ref: string) => (await sql`select status, user_id from purchases where provider_ref = ${ref}`)[0];

async function main() {
  const tag = Date.now();
  const A = `cartao.${tag}@teste.local`, P = `pix.${tag}@teste.local`, N = `novo.${tag}@teste.local`;
  await sql`insert into auth.users (email) values (${A}), (${P})`;

  const bad = await send("checkout.session.completed", session(A, `cs_bad_${tag}`, true, `pi_bad_${tag}`), { badSig: true });
  ok(bad.status === 400 && !(await purchase(`cs_bad_${tag}`)), "assinatura inválida é recusada (400) e nada é gravado");

  const first = await send("checkout.session.completed", session(A, `cs_a_${tag}`, true, `pi_a_${tag}`));
  ok(first.status === 200 && (await access(A)), "cartão pago: compra gravada e acesso liberado");
  const again = await send("checkout.session.completed", session(A, `cs_a_${tag}`, true, `pi_a_${tag}`), { id: first.id });
  ok(again.status === 200 && again.body.result === "duplicate", "mesmo evento de novo: reconhecido como duplicado");
  const [{ c }] = await sql`select count(*)::int as c from purchases where provider_ref = ${`cs_a_${tag}`}`;
  ok(c === 1, "evento repetido não duplica a compra");

  await send("checkout.session.completed", session(P, `cs_p_${tag}`, false, `pi_p_${tag}`));
  ok((await purchase(`cs_p_${tag}`))?.status === "pending" && !(await access(P)), "Pix gerado: compra pendente, sem acesso");
  await send("checkout.session.async_payment_succeeded", session(P, `cs_p_${tag}`, true, `pi_p_${tag}`));
  ok((await purchase(`cs_p_${tag}`))?.status === "paid" && (await access(P)), "Pix confirmado depois: acesso liberado");

  await send("checkout.session.completed", session(N, `cs_n_${tag}`, true, `pi_n_${tag}`));
  const pn = await purchase(`cs_n_${tag}`);
  ok(pn?.status === "paid" && pn.user_id === null, "compra de quem ainda não tem conta: paga, aguardando o primeiro login");

  const ref = await send("charge.refunded", { id: `ch_${tag}`, object: "charge", refunded: true, payment_intent: `pi_a_${tag}` });
  ok(ref.status === 200 && (await purchase(`cs_a_${tag}`))?.status === "refunded" && !(await access(A)), "reembolso total: acesso revogado");
  await send("checkout.session.completed", session(A, `cs_a_${tag}`, true, `pi_a_${tag}`));
  ok((await purchase(`cs_a_${tag}`))?.status === "refunded" && !(await access(A)), "evento atrasado não reabre compra reembolsada");

  const dis = await send("charge.dispute.created", { id: `dp_${tag}`, object: "dispute", payment_intent: `pi_p_${tag}` });
  ok(dis.status === 200 && (await purchase(`cs_p_${tag}`))?.status === "chargeback" && !(await access(P)), "contestação: acesso revogado");

  const unknown = await send("checkout.session.completed", { ...session(A, `cs_x_${tag}`, true, `pi_x_${tag}`), metadata: { product_code: "nao-existe" } });
  const [dead] = await sql`select error, processed_at from webhook_events where event_id = ${unknown.id}`;
  ok(unknown.status === 500 && dead?.error && !dead.processed_at, "evento com erro: 500 (Stripe tenta de novo) e fica registrado como falha");

  const ign = await send("customer.created", { id: `cus_${tag}`, object: "customer" });
  ok(ign.status === 200 && ign.body.result === "ignored", "evento que não usamos: aceito e ignorado");

  console.log(fails ? `\n${fails} falha(s).` : "\nWebhook ok.");
  // e-mail do novo comprador fica para o teste de login: N
  console.log(`NOVO_COMPRADOR=${N}`);
}
main().then(() => sql.end()).then(() => process.exit(fails ? 1 : 0)).catch(async (e) => { console.error(e); await sql.end(); process.exit(1); });
