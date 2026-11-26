import { NextResponse } from "next/server";
import { dataMode } from "@/lib/env";
import { admin } from "@/lib/data/pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Para monitores de disponibilidade: 200 se o app e o banco respondem, 503 se o banco não responde. Não expõe detalhes. */
export async function GET() {
  if (dataMode() !== "postgres") return NextResponse.json({ ok: true, db: "none" });
  try {
    await Promise.race([admin()`select 1`, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 3000))]);
    return NextResponse.json({ ok: true, db: "up" }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, db: "down" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
