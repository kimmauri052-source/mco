import { defineConfig, devices } from "@playwright/test";

/**
 * Testes de ponta a ponta contra o build de produção, com banco Postgres local e login de desenvolvimento.
 * Antes: ./scripts/test-db.sh (sobe o Postgres de teste). Depois: npm run test:e2e
 */
const PORT = 3100;
export const TEST_ENV = {
  DATABASE_URL: "postgres://postgres@localhost:5499/clube",
  ALLOW_DEV_LOGIN: "1",
  DEV_SESSION_SECRET: "e2e-secret-local-only-0123456789abcdef",
  STRIPE_WEBHOOK_SECRET: "whsec_e2e_local",
  CRON_SECRET: "e2e-cron",
  STRIPE_SECRET_KEY: "sk_test_simulado",           // falsa: só fala com o Stripe simulado abaixo
  STRIPE_API_BASE: "http://localhost:12111",       // e2e/stripe-mock.mjs (ignorado em produção)
  NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
  NEXT_TELEMETRY_DISABLED: "1",
};
for (const [k, v] of Object.entries(TEST_ENV)) process.env[k] ??= v;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "e2e-report" }]],
  globalSetup: "./e2e/global-setup.ts",
  use: { baseURL: `http://localhost:${PORT}`, locale: "pt-BR", timezoneId: "America/Sao_Paulo", trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } }, testIgnore: /mobile\.spec/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /mobile\.spec/ },
  ],
  webServer: [
    { command: "node e2e/stripe-mock.mjs", url: "http://localhost:12111/__health", reuseExistingServer: false },
    {
      command: `npm run build && npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}/design`,
      timeout: 300_000,
      reuseExistingServer: false,
      env: TEST_ENV,
    },
  ],
});
