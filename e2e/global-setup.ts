import { execSync } from "node:child_process";
import postgres from "postgres";

/** Banco limpo a cada rodada: aplica o stub de auth + migrações + seed e apaga os dados de testes anteriores. */
export default async function globalSetup() {
  const url = process.env.DATABASE_URL!;
  execSync("npx tsx scripts/migrate.ts --local-stub --seed", { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } });
  const sql = postgres(url, { prepare: false, onnotice: () => {} });
  await sql`truncate case_progress, case_notes, accusations, game_saves, entitlements, purchases, webhook_events, rate_limits`;
  await sql`delete from auth.users`;
  await sql.end();
}
