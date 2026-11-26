// Roda as migrações em ordem, uma vez cada. Uso: DATABASE_URL=... npm run db:migrate
// Com --seed roda também supabase/seed.sql. Com --local-stub cria antes o "auth" de teste (só banco local!).
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) { console.error("Defina DATABASE_URL (conexão direta do Supabase, porta 5432)."); process.exit(1); }
const sql = postgres(url, { prepare: false, onnotice: () => {} });
const dir = path.join(process.cwd(), "supabase");

async function main() {
  if (process.argv.includes("--local-stub")) {
    if (/supabase\.(co|com)/.test(url!)) throw new Error("--local-stub é só para banco local");
    await sql.unsafe(fs.readFileSync(path.join(dir, "local", "auth-stub.sql"), "utf8"));
    console.log("· stub de auth local aplicado");
  }
  await sql`create schema if not exists meta`;
  await sql`create table if not exists meta.migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set((await sql`select name from meta.migrations`).map((r) => r.name as string));
  const files = fs.readdirSync(path.join(dir, "migrations")).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) {
    if (done.has(f)) { console.log(`= ${f}`); continue; }
    await sql.begin(async (tx) => {
      await tx.unsafe(fs.readFileSync(path.join(dir, "migrations", f), "utf8"));
      await tx`insert into meta.migrations (name) values (${f})`;
    });
    console.log(`✓ ${f}`);
  }
  if (process.argv.includes("--seed")) {
    await sql.unsafe(fs.readFileSync(path.join(dir, "seed.sql"), "utf8"));
    console.log("✓ seed.sql");
  }
}
main().then(() => sql.end()).catch(async (e) => { console.error(e.message); await sql.end(); process.exit(1); });
