import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { env } from "@/lib/env";
import { admin } from "@/lib/data/pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Limpeza diária (Vercel Cron). Apaga webhooks processados há 90+ dias e janelas de limite antigas. */
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${env.cronSecret ?? ""}`;
  if (!env.cronSecret || auth.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(auth), Buffer.from(expected)))
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  const sql = admin();
  const w = await sql`delete from webhook_events where processed_at < now() - interval '90 days'`;
  const r = await sql`delete from rate_limits where window_start < now() - interval '1 day'`;
  const [dead] = await sql`select count(*)::int as n from webhook_events where processed_at is null and error is not null and created_at < now() - interval '1 day'`;
  if (dead.n > 0) console.warn(`${dead.n} webhook(s) com falha há mais de 1 dia: veja webhook_events`);
  return NextResponse.json({ webhooks: w.count, rateLimits: r.count, deadLetters: dead.n });
}
