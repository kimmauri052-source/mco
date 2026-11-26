import { test, expect, buyer, reachStage, accuse, RIGHT, CASE, sql, a11y, login, uniqueEmail, grantAccess } from "./fixtures";

test.describe("F01 Membro resolve um caso", () => {
  test("F01-H1 caminho feliz: 5 etapas, acusação certa, resolução 4 de 4", async ({ page }) => {
    await buyer(page, "h1");
    await page.goto("/pt-BR/casos");
    await a11y(page, "S01 casos");
    await page.getByRole("link", { name: "A Chave do Sótão" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "A Chave do Sótão" })).toBeVisible();
    await a11y(page, "S05 intro");
    await page.getByRole("button", { name: "Começar investigação" }).click();
    for (let n = 1; n <= 5; n++) {
      await expect(page.getByText(new RegExp(`Etapa ${n} de 7`))).toBeVisible();
      // target-size: o rodapé fixo cobre parte da lista até a pessoa rolar (esperado num rodapé fixo).
      // O risco real, foco escondido atrás dele, é coberto pelo teste F01-E10.
      await a11y(page, `S06.${n} etapa ${n}`, { disable: ["target-size"] });
      if (n < 5) await page.getByRole("button", { name: /Próxima etapa/ }).click();
    }
    await page.getByRole("button", { name: "Ir para a acusação" }).click();
    await expect(page).toHaveURL(/acusacao/);
    await a11y(page, "S10 acusação (aviso)");
    await accuse(page, RIGHT);
    await a11y(page, "S10 acusação (pergunta 4)");
    await page.getByRole("button", { name: "Enviar acusação" }).click();
    await expect(page).toHaveURL(/resolucao/);
    await expect(page.getByText("4 de 4", { exact: true })).toBeVisible();
    await a11y(page, "S06.7 resolução");
    await page.goto("/pt-BR/casos");
    await expect(page.getByText("Resolvido · 4 de 4")).toBeVisible();
  });

  test("F01-E1 clique duplo em Enviar grava uma acusação só", async ({ page }) => {
    const email = await buyer(page, "e1");
    await reachStage(page, 1);
    await accuse(page, RIGHT);
    const send = page.getByRole("button", { name: "Enviar acusação" });
    await send.dblclick();
    await expect(page).toHaveURL(/resolucao/);
    const [{ n }] = await sql`select count(*)::int as n from accusations a join auth.users u on u.id = a.user_id where u.email = ${email}`;
    expect(n).toBe(1);
  });

  test("F01-E2 recarregar no meio mantém a etapa; voltar no navegador não quebra", async ({ page }) => {
    await buyer(page, "e2");
    await reachStage(page, 3);
    await page.reload();
    await expect(page.getByText(/Etapa 3 de 7/)).toBeVisible();
    await page.goBack();
    await expect(page.getByText(/Etapa 2 de 7/)).toBeVisible();
    await page.goto(CASE);
    await expect(page.getByRole("button", { name: "Retomar na etapa 3" })).toBeVisible();
  });

  test("F01-E3 etapa ainda bloqueada devolve para a etapa liberada", async ({ page }) => {
    await buyer(page, "e3");
    const r = await page.request.get(`${CASE}/etapa/4`, { maxRedirects: 0 });
    expect(r.status(), "etapa bloqueada responde com redirecionamento HTTP (BUG-002)").toBe(307);
    await page.goto(`${CASE}/etapa/4`);
    await expect(page).toHaveURL(new RegExp(`${CASE}$`));
    await reachStage(page, 2);
    await page.goto(`${CASE}/etapa/5`);
    await expect(page).toHaveURL(/etapa\/2$/);
  });

  test("F01-E4 depois de acusar não dá para acusar de novo (sem reiniciar)", async ({ page }) => {
    await buyer(page, "e4");
    await reachStage(page, 1);
    await accuse(page, RIGHT);
    await page.getByRole("button", { name: "Enviar acusação" }).click();
    await expect(page).toHaveURL(/resolucao/);
    await page.goto(`${CASE}/acusacao`);
    await expect(page).toHaveURL(/resolucao/);
  });

  test("F01-E5 reiniciar abre nova tentativa e permite acusar de novo", async ({ page }) => {
    await buyer(page, "e5");
    await reachStage(page, 1);
    await accuse(page, { ...RIGHT, who: "Bruno Kato" });
    await page.getByRole("button", { name: "Enviar acusação" }).click();
    await expect(page.getByText("3 de 4", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Jogar de novo" }).click();
    await expect(page).toHaveURL(/etapa\/1/);
    await accuse(page, RIGHT);
    await page.getByRole("button", { name: "Enviar acusação" }).click();
    await expect(page.getByText("4 de 4", { exact: true })).toBeVisible();
  });

  test("F01-E6 evidências: no máximo 6, as outras ficam desativadas", async ({ page }) => {
    await buyer(page, "e6");
    await reachStage(page, 1);
    await accuse(page, { ...RIGHT, evidence: [] });
    const boxes = page.getByRole("checkbox");
    for (let i = 0; i < 6; i++) await boxes.nth(i).check({ force: true });
    await expect(page.getByText("6/6 selecionadas")).toBeVisible();
    await expect(boxes.nth(6)).toBeDisabled();
    await boxes.nth(0).uncheck({ force: true });
    await expect(boxes.nth(6)).toBeEnabled();
  });

  test("F01-E7 só teclado: do aviso até a resolução", async ({ page }) => {
    await buyer(page, "e7");
    await reachStage(page, 1);
    await page.goto(`${CASE}/acusacao`);
    await page.getByRole("button", { name: "Iniciar a acusação" }).focus();
    await page.keyboard.press("Enter");
    for (let q = 0; q < 3; q++) {
      await page.getByRole("radio").first().focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Space");
      await page.keyboard.press("Enter");
    }
    for (let i = 0; i < 3; i++) { await page.getByRole("checkbox").nth(i).focus(); await page.keyboard.press("Space"); }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/resolucao/);
  });

  test("F01-E8 progresso de um usuário não aparece para outro", async ({ page, browser }) => {
    await buyer(page, "e8a");
    await reachStage(page, 4);
    const other = await browser.newPage();
    const b = uniqueEmail("e8b"); await grantAccess(b); await login(other, b);
    await other.goto(CASE);
    await expect(other.getByRole("button", { name: "Começar investigação" })).toBeVisible();
    await other.goto(`${CASE}/etapa/4`);
    await expect(other).toHaveURL(new RegExp(`${CASE}$`));
    await other.close();
  });

  test("F01-N1 acusação errada: 0 de 4, com a explicação de cada pergunta", async ({ page }) => {
    await buyer(page, "n1");
    await reachStage(page, 1);
    await accuse(page, { who: "Lúcia Menezes", motive: "Ficar com o piano que tinha sido prometido", time: "Perto das 06:50 de domingo", evidence: ["A escada não tem degrau quebrado", "Foto de Bruno no palco às 22:47"] });
    await page.getByRole("button", { name: "Enviar acusação" }).click();
    await expect(page.getByText("0 de 4", { exact: true })).toBeVisible();
    await expect(page.getByText(/· Errado/)).toHaveCount(4);
  });

  test("F01-N2 caso inexistente: página 404", async ({ page }) => {
    await buyer(page, "n2");
    const r = await page.goto("/pt-BR/casos/nao-existe");
    expect(r?.status()).toBe(404);
    await expect(page.getByText("Não encontramos esta página.")).toBeVisible();
  });

  test("F01-E9 modo focado: etapas e acusação sem barra lateral, com Dossiê no cabeçalho e botão fixo", async ({ page }) => {
    await buyer(page, "e9");
    await reachStage(page, 3);
    await expect(page.getByRole("navigation", { name: "Seções do caso" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Dossiê" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Próxima etapa/ })).toBeInViewport(); // fixo no rodapé, sem rolar
    await page.goto(`${CASE}/acusacao`);
    await expect(page.getByRole("navigation", { name: "Seções do caso" })).toHaveCount(0);
    await page.goto(`${CASE}/dossie`);
    await expect(page.getByRole("navigation", { name: "Seções do caso" }).first()).toBeAttached();
  });

  test("F01-E10 com o teclado, nenhum item focado fica atrás do rodapé fixo", async ({ page }) => {
    await buyer(page, "e10");
    await reachStage(page, 4);
    await page.evaluate(() => window.scrollTo(0, 0));
    const cta = page.locator("[data-sticky-cta]");
    let checked = 0;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el.closest("[data-sticky-cta]") || el === document.body) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, text: (el.textContent ?? "").trim().slice(0, 40) };
      });
      if (!info) continue;
      const bar = (await cta.boundingBox())!;
      // o item focado precisa estar inteiro acima do rodapé
      expect(info.bottom, `"${info.text}" focado atrás do rodapé`).toBeLessThanOrEqual(bar.y + 1);
      checked++;
    }
    expect(checked).toBeGreaterThan(10);
  });
});
