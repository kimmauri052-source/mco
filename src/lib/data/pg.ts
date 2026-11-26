import "server-only";
import postgres from "postgres";

/**
 * Conexão com o Postgres do Supabase (pooler em modo transação: prepare desligado).
 * Duas formas de usar:
 *  - asUser(): roda como o papel `authenticated` com o id do usuário no JWT. O RLS vale.
 *  - admin:    roda como dono do banco. Só para webhook, correção da acusação e tarefas do servidor.
 */
const g = globalThis as unknown as { __pg?: postgres.Sql };

export function admin(): postgres.Sql {
  if (!g.__pg) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL não definida");
    g.__pg = postgres(url, { prepare: false, max: 5, idle_timeout: 20, onnotice: () => {} });
  }
  return g.__pg;
}

export async function asUser<T>(user: { id: string; email?: string }, fn: (tx: postgres.TransactionSql) => Promise<T>): Promise<T> {
  return admin().begin(async (tx) => {
    await tx.unsafe("set local role authenticated");
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: user.id, email: user.email ?? "", role: "authenticated" })}, true)`;
    return fn(tx);
  });
}

/** true = pode seguir; false = passou do limite. */
export async function rateLimit(key: string, windowSeconds: number, max: number): Promise<boolean> {
  const [r] = await admin()`select hit_rate_limit(${key}, ${windowSeconds}, ${max}) as ok`;
  return r.ok as boolean;
}
