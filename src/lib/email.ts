import "server-only";
import { env } from "./env";

/** E-mail transacional pela API oficial do Resend. Sem chave (desenvolvimento), só registra no log. */
export async function sendEmail(to: string, subject: string, html: string, text: string, idempotencyKey: string) {
  if (!env.resendKey || !env.emailFrom) {
    console.log(`[email:dev] para=${to.replace(/(.).*@/, "$1***@")} assunto="${subject}"`);
    return { ok: true, dev: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({ from: env.emailFrom, to: [to], subject, html, text }),
  });
  if (!res.ok) throw new Error(`Resend respondeu ${res.status}`);
  return { ok: true };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Modelo do e-mail "seu acesso está liberado". Texto escrito para o clone. */
export function accessEmail(locale: string, brand: string) {
  const es = locale === "es";
  const url = `${env.siteUrl}/${es ? "es" : "pt-BR"}/entrar`;
  const subject = es ? `Tu acceso a ${brand} está listo` : `Seu acesso ao ${brand} está liberado`;
  const lines = es
    ? ["Recibimos tu pago. Gracias.", "Para entrar, abre el enlace de abajo y escribe este mismo correo: te enviaremos un enlace de acceso, sin contraseña.", "Si no hiciste esta compra, responde a este correo."]
    : ["Recebemos seu pagamento. Obrigado!", "Para entrar, abra o link abaixo e digite este mesmo e-mail: mandamos um link de acesso, sem senha.", "Se você não fez esta compra, responda a este e-mail."];
  const cta = es ? "Entrar" : "Entrar";
  const html = `<!doctype html><html lang="${es ? "es" : "pt-BR"}"><body style="margin:0;background:#0a0e1a;color:#eef1f8;font-family:Arial,sans-serif">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<p style="font-family:monospace;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#a7b0c7">${esc(brand)}</p>
<h1 style="font-family:Georgia,serif;font-weight:600;font-size:26px;margin:8px 0 16px">${esc(subject)}</h1>
${lines.map((l) => `<p style="font-size:16px;line-height:24px;color:#eef1f8">${esc(l)}</p>`).join("")}
<p style="margin:28px 0"><a href="${url}" style="display:inline-block;background:#3cc8dc;color:#04222a;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:10px">${cta}</a></p>
<p style="font-size:12px;color:#8d97b2">${esc(url)}</p></div></body></html>`;
  const text = `${subject}\n\n${lines.join("\n\n")}\n\n${url}\n`;
  return { subject, html, text };
}
