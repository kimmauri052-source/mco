// Stripe SIMULADO para os testes locais. Responde só ao que o app usa e registra cada chamada.
// Nunca é usado em produção: o app só o enxerga via STRIPE_API_BASE fora de produção.
import http from "node:http";

const PORT = Number(process.env.STRIPE_MOCK_PORT ?? 12111);
const calls = [];
const sessions = new Map();

const readBody = (req) => new Promise((ok) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => ok(b)); });
const json = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === "/__health") return json(res, 200, { ok: true });
  if (url.pathname === "/__calls") return json(res, 200, calls);
  if (url.pathname === "/checkout-simulado") { res.writeHead(200, { "content-type": "text/html" }); return res.end("<h1>Checkout simulado</h1>"); }

  const body = Object.fromEntries(new URLSearchParams(await readBody(req)));
  calls.push({ method: req.method, path: url.pathname, body, idempotencyKey: req.headers["idempotency-key"] ?? null, auth: (req.headers.authorization ?? "").slice(0, 12) });

  if (req.method === "POST" && url.pathname === "/v1/checkout/sessions") {
    const id = `cs_mock_${Date.now()}_${calls.length}`;
    sessions.set(id, { id, object: "checkout.session", payment_status: "paid" });
    return json(res, 200, { id, object: "checkout.session", url: `http://localhost:${PORT}/checkout-simulado?id=${id}` });
  }
  const m = url.pathname.match(/^\/v1\/checkout\/sessions\/(.+)$/);
  if (req.method === "GET" && m) return json(res, 200, sessions.get(m[1]) ?? { id: m[1], object: "checkout.session", payment_status: "unpaid" });
  if (req.method === "POST" && url.pathname === "/v1/refunds") {
    if (String(body.payment_intent ?? "").includes("falha")) return json(res, 402, { error: { type: "invalid_request_error", message: "simulado: reembolso recusado" } });
    return json(res, 200, { id: `re_mock_${calls.length}`, object: "refund", status: "succeeded", payment_intent: body.payment_intent });
  }
  json(res, 404, { error: { type: "invalid_request_error", message: `mock: ${req.method} ${url.pathname} não simulado` } });
}).listen(PORT, () => console.log(`stripe simulado em http://localhost:${PORT}`));
