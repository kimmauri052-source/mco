import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

/** Cliente do Supabase com a sessão do usuário (cookies http-only). Só para Auth. */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl!, env.supabaseKey!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { for (const { name, value, options } of list) store.set(name, value, options); }
        catch { /* chamado de um Server Component: o proxy renova os cookies */ }
      },
    },
  });
}

/** Cliente administrativo (service role). Só no servidor, só para excluir conta. */
export function supabaseAdmin() {
  if (!env.supabaseServiceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY não definida");
  return createClient(env.supabaseUrl!, env.supabaseServiceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
