import { test, expect, buyer, a11y } from "./fixtures";

const C2 = "/pt-BR/casos/silencio-no-ar";
async function accuse2(page: import("@playwright/test").Page, a: { who: string; motive: string; time: string; evidence: string[] }) {
  await page.goto(`${C2}/acusacao`);
  await page.getByRole("button", { name: "Iniciar a acusação" }).click();
  for (const label of [a.who, a.motive, a.time]) {
    await page.getByRole("radio", { name: label }).check({ force: true });
    await page.getByRole("button", { name: "Próximo" }).click();
  }
  for (const e of a.evidence) await page.getByRole("checkbox", { name: e }).check({ force: true });
  await page.getByRole("button", { name: "Enviar acusação" }).click();
  await expect(page).toHaveURL(/resolucao/);
}

test.describe("Caso #002 · Silêncio no Ar", () => {
  test("C2-H1 aparece no catálogo, abre, e a acusação certa dá 4 de 4", async ({ page }) => {
    await buyer(page, "c2h1");
    await page.goto("/pt-BR/casos");
    await page.getByRole("link", { name: "Silêncio no Ar" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Silêncio no Ar" })).toBeVisible();
    await page.getByRole("button", { name: "Quebrar o lacre" }).click();
    await expect(page).toHaveURL(/etapa\/1/);
    for (const p of ["cena", "documentos/automacao", "linha-do-tempo", "suspeitos/debora"]) { await page.goto(`${C2}/${p}`); await a11y(page, `caso 2 ${p}`); }
    await accuse2(page, {
      who: "Débora Lins", motive: "Impedir que ele revelasse o desvio das doações da campanha", time: "Entre 23:10 e 23:15",
      evidence: ["Modo automático ligado às 23:14 com o login de Débora", "Débora saiu pela catraca às 23:41, não às 22:45", "Os blocos de \"Hora certa\" foram gravados às 21h"],
    });
    await expect(page.getByText("4 de 4", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "A voz no ar era uma gravação" })).toBeVisible();
  });

  test("C2-N1 cair na pista falsa (morte natural às 00:31) dá 0 de 4", async ({ page }) => {
    await buyer(page, "c2n1");
    await page.goto(C2);
    await page.getByRole("button", { name: "Quebrar o lacre" }).click();
    await accuse2(page, {
      who: "Ninguém: foi um problema do coração", motive: "Ficar com o horário do programa", time: "Às 00:31, quando o alarme tocou",
      evidence: ["O relógio do estúdio estava certo", "A advertência por escrito ao Caio"],
    });
    await expect(page.getByText("0 de 4", { exact: true })).toBeVisible();
  });
});
