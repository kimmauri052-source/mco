import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser, hasAccess } from "@/lib/auth";
import { db } from "@/lib/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/).max(80), body: z.string().max(50_000) });

/**
 * Salva as notas quando a página está fechando (navigator.sendBeacon).
 * A server action não serve aqui: o navegador cancela fetch normal ao descarregar a página.
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "origem" }, { status: 403 });
  const user = await getSessionUser();
  if (!user || !(await hasAccess(user))) return NextResponse.json({ error: "auth" }, { status: 401 });
  const raw = await req.text();
  if (raw.length > 260_000) return NextResponse.json({ error: "grande" }, { status: 413 });
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return NextResponse.json({ error: "json" }, { status: 400 }); }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "invalido" }, { status: 400 });
  await db.saveNotes(user.id, parsed.data.slug, parsed.data.body);
  return NextResponse.json({ ok: true });
}
