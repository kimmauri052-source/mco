// Testa as regras de acesso (RLS + permissões) com dois usuários. Só em banco local com o stub de auth.
// Uso: DATABASE_URL=postgres://postgres@localhost:5499/clube npm run test:rls
import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false, onnotice: () => {} });
let fails = 0;
const ok = (cond: boolean, msg: string) => { console.log(`${cond ? "✓" : "✗"} ${msg}`); if (!cond) fails++; };

/** Roda fn como usuário autenticado (como o Supabase faz com o JWT) e desfaz tudo no fim. */
async function as<T>(user: { id: string; email: string } | null, fn: (tx: postgres.TransactionSql) => Promise<T>): Promise<T | Error> {
  try {
    return await sql.begin(async (tx) => {
      await tx.unsafe(`set local role ${user ? "authenticated" : "anon"}`);
      if (user) await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: user.id, email: user.email, role: "authenticated" })}, true)`;
      return await fn(tx);
    });
  } catch (e) { return e as Error; }
}
const denied = (r: unknown) => r instanceof Error && /permission denied|row-level security/.test(r.message);

async function main() {
  await sql`delete from auth.users where email like '%@teste.local'`;
  await sql`delete from purchases where email like '%@teste.local'`;
  const [a] = await sql`insert into auth.users (email) values ('ana@teste.local') returning id, email`;
  const [b] = await sql`insert into auth.users (email) values ('bia@teste.local') returning id, email`;
  const A = { id: a.id as string, email: a.email as string }, Bu = { id: b.id as string, email: b.email as string };
  const [prod] = await sql`select id from products where code = 'acesso-vitalicio'`;

  // A escreve progresso, notas e jogo
  await as(A, (tx) => tx`insert into case_progress (user_id, case_slug, opened_items) values (${A.id}, 'caso-x', ${["DOC-01"]})`);
  await as(A, (tx) => tx`insert into case_notes (user_id, case_slug, body) values (${A.id}, 'caso-x', 'segredo da Ana')`);
  await as(A, (tx) => tx`insert into game_saves (user_id, game_slug, data) values (${A.id}, 'jogo', '{"x":1}')`);
  // servidor (dono) grava acusação e acesso de A
  await sql`insert into accusations (user_id, case_slug, who, motive, time_key, evidence, score, result) values (${A.id}, 'caso-x', 'w','m','t', ${["e1", "e2"]}, 4, '{}')`;
  const [pur] = await sql`insert into purchases (email, product_id, provider, provider_ref, amount_cents, currency, status, user_id) values (${A.email}, ${prod.id}, 'stripe', 'cs_test_a', 4790, 'BRL', 'paid', ${A.id}) returning id`;
  await sql`insert into entitlements (user_id, product_id, purchase_id) values (${A.id}, ${prod.id}, ${pur.id})`;

  // A enxerga o que é dela
  const aNotes = await as(A, (tx) => tx`select body from case_notes`);
  ok(Array.isArray(aNotes) && aNotes.length === 1, "A lê as próprias notas");
  const aAccess = await as(A, (tx) => tx`select has_access() as v`);
  ok(Array.isArray(aAccess) && aAccess[0].v === true, "A tem acesso pago");

  // B não enxerga nada de A
  for (const t of ["case_progress", "case_notes", "game_saves", "accusations", "purchases", "entitlements"]) {
    const r = await as(Bu, (tx) => tx.unsafe(`select * from ${t}`));
    ok(Array.isArray(r) && r.length === 0, `B não vê ${t} de A`);
  }
  const bAccess = await as(Bu, (tx) => tx`select has_access() as v`);
  ok(Array.isArray(bAccess) && bAccess[0].v === false, "B não tem acesso pago");

  // B não altera nem apaga o que é de A
  const upd = await as(Bu, (tx) => tx`update case_notes set body = 'hackeado' returning id`);
  ok(Array.isArray(upd) && upd.length === 0, "B não altera notas de A");
  const del = await as(Bu, (tx) => tx`delete from case_progress returning id`);
  ok(Array.isArray(del) && del.length === 0, "B não apaga progresso de A");
  const ins = await as(Bu, (tx) => tx`insert into case_notes (user_id, case_slug, body) values (${A.id}, 'caso-y', 'falso')`);
  ok(denied(ins), "B não cria notas em nome de A");

  // Ninguém se dá acesso, pontuação ou compra pelo cliente
  ok(denied(await as(Bu, (tx) => tx`insert into entitlements (user_id, product_id) values (${Bu.id}, ${prod.id})`)), "B não se concede acesso");
  ok(denied(await as(Bu, (tx) => tx`insert into accusations (user_id, case_slug, who, motive, time_key, evidence, score, result) values (${Bu.id}, 'caso-x', 'w','m','t', ${["e1", "e2"]}, 4, '{}')`)), "B não grava a própria acusação/pontuação");
  ok(denied(await as(A, (tx) => tx`update accusations set score = 4`)), "A não altera a própria pontuação");
  ok(denied(await as(Bu, (tx) => tx`insert into purchases (email, product_id, provider, provider_ref, amount_cents, currency, status) values (${Bu.email}, ${prod.id}, 'stripe', 'fake', 0, 'BRL', 'paid')`)), "B não forja uma compra");
  ok(denied(await as(Bu, (tx) => tx`select * from webhook_events`)), "B não lê webhooks");
  ok(denied(await as(Bu, (tx) => tx`select hit_rate_limit('x', 60, 1)`)), "B não mexe no controle de requisições");
  ok(denied(await as(null, (tx) => tx`select * from case_notes`)), "anônimo não lê notas");
  const prods = await as(null, (tx) => tx`select code from products`);
  ok(Array.isArray(prods) && prods.length >= 1, "anônimo vê produtos à venda");

  // Compra feita antes da conta: claim no primeiro login
  const [c] = await sql`insert into auth.users (email) values ('caio@teste.local') returning id, email`;
  await sql`insert into purchases (email, product_id, provider, provider_ref, amount_cents, currency, status) values ('caio@teste.local', ${prod.id}, 'stripe', 'cs_test_c', 4790, 'BRL', 'paid')`;
  const C = { id: c.id as string, email: c.email as string };
  const before = await as(C, (tx) => tx`select has_access() as v`);
  const claimed = await as(C, (tx) => tx`select claim_purchases() as n`);
  const after = await sql.begin(async (tx) => { await tx.unsafe("set local role authenticated"); await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: C.id, email: C.email })}, true)`; return tx`select has_access() as v`; });
  ok(Array.isArray(before) && before[0].v === false && Array.isArray(claimed) && claimed[0].n === 1 && after[0].v === true, "compra feita antes da conta é ligada no primeiro login");
  const bClaim = await as(Bu, (tx) => tx`select claim_purchases() as n`);
  ok(Array.isArray(bClaim) && bClaim[0].n === 0, "B não reivindica compras de outro e-mail");

  // Excluir conta apaga os dados e mantém a compra anônima para a contabilidade
  await sql`delete from auth.users where id = ${A.id}`;
  const [{ n }] = await sql`select (select count(*) from case_notes where user_id = ${A.id}) + (select count(*) from case_progress where user_id = ${A.id}) + (select count(*) from accusations where user_id = ${A.id}) + (select count(*) from entitlements where user_id = ${A.id}) as n`;
  const [kept] = await sql`select user_id from purchases where provider_ref = 'cs_test_a'`;
  ok(Number(n) === 0 && kept.user_id === null, "excluir conta apaga tudo do usuário e anonimiza a compra");

  // Controle de requisições
  const hits = [];
  for (let i = 0; i < 4; i++) hits.push((await sql`select hit_rate_limit('teste:rl', 60, 3) as ok`)[0].ok);
  ok(hits.join() === "true,true,true,false", "limite de requisições corta na 4ª tentativa");

  await sql`delete from auth.users where email like '%@teste.local'`;
  await sql`delete from purchases where email like '%@teste.local'`;
  await sql`delete from rate_limits where key = 'teste:rl'`;
  console.log(fails ? `\n${fails} falha(s).` : "\nRLS ok.");
}
main().then(() => sql.end()).then(() => process.exit(fails ? 1 : 0)).catch(async (e) => { console.error(e); await sql.end(); process.exit(1); });
