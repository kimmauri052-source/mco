import "server-only";
import crypto from "node:crypto";
import { headers } from "next/headers";

/** IP do visitante, já em hash: serve de chave de limite sem guardar o IP. */
export async function ipKey(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "local").split(",")[0].trim();
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 32);
}
export function emailKey(email: string) {
  return crypto.createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 32);
}
/** Só aceita voltar para caminhos internos (evita redirecionamento aberto). */
export function safeNext(next: unknown, fallback: string) {
  return typeof next === "string" && /^\/(?!\/)[\w\-/?=&.%]*$/.test(next) ? next : fallback;
}
