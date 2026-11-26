# Arquitetura: clone do "Club de Detectives" (nome definitivo vem do `/replica-brand`)

Base: `replica/recon.md` e `replica/features.csv`. Idioma principal: **PT-BR**, com ES pronto para entrar.

## A decisão que define o resto

**Os casos são conteúdo, não código, e ficam fora do banco.** Cada caso é uma pasta no repositório:

```
content/
  cases/
    o-relogio-parado/          ← slug (exemplo; o caso precisa ser escrito do zero)
      case.json                ← estrutura comum a todos os idiomas (ids, fotos, hotspots, horários)
      pt-BR.json               ← textos em português
      es.json                  ← textos em espanhol (opcional)
      solution.json            ← gabarito + resolução. SÓ É LIDO NO SERVIDOR
      images/
  games/
    quiz-de-casal/pt-BR.json
```

Por quê:
- Escrever, revisar e traduzir um caso vira editar JSON com diff no Git. Não precisa de painel de admin.
- Um schema Zod valida cada caso no build. Uma pista que aponta para um documento inexistente quebra o build, não o jogo.
- O banco fica pequeno: guarda só o que pertence ao usuário.
- **Correção mais segura que a do original.** No original, as opções da acusação ficam no navegador. No clone, `solution.json` nunca é enviado ao cliente: a correção e a resolução vêm do servidor.

## Stack

| camada | escolha | por quê |
| --- | --- | --- |
| web | Next.js (App Router) + TypeScript | Server Components leem o JSON dos casos no servidor; server actions corrigem a acusação |
| estilo | Tailwind + tokens do `/replica-design` | tema escuro com poucos tokens |
| i18n | `next-intl`, rotas `/pt-BR/...` e `/es/...` | troca de idioma como no original; textos da interface em `messages/pt-BR.json` |
| validação de conteúdo | Zod + script `content:check` no CI | conteúdo quebrado não chega em produção |
| banco | Postgres no Supabase | gerenciado, com RLS; tem plano grátis |
| ORM | Drizzle | SQL explícito, tipos gerados, migrações em arquivo |
| auth | Supabase Auth, **link mágico por e-mail** | quem compra infoproduto não quer senha; o e-mail da compra vira o login |
| pagamentos | **Stripe Checkout (cartão + Pix)**, pagamento único | aceita Pix no Brasil; webhook simples. Se preferir Hotmart/Kiwify (afiliados), troque só o webhook: o resto lê `entitlements` |
| e-mail | Resend | envia o link de acesso e o recibo; domínio próprio com SPF/DKIM |
| arquivos | imagens dos casos em `public/` via `next/image` (CDN da Vercel) | são estáticas e versionadas com o caso; R2 só se passar de ~1 GB |
| jobs | nenhum no início; Vercel Cron só para limpar `webhook_events` velhos | não existe processo periódico no produto |
| hospedagem | Vercel | deploy por push, preview por PR |
| mobile | PWA (manifest + layout responsivo) | o original é web; um app nativo fica para depois, se houver demanda |

Um banco só. Nada de microserviços.

## Schema

**9 tabelas.** Acesso controlado por **RLS do Postgres**. SQL completo em `replica/schema.sql`, testado num Postgres 16 local.

| tabela | dono | para quê |
| --- | --- | --- |
| `profiles` | usuário | nome e idioma preferido |
| `products` | — (leitura pública) | o que se vende, preço em centavos + moeda |
| `purchases` | usuário (só leitura) | espelho do checkout; `unique(provider, provider_ref)` |
| `entitlements` | usuário (só leitura) | **o que libera a área de membros** |
| `case_progress` | usuário | etapa atual e máxima, itens abertos (`opened_items text[]`), status |
| `case_notes` | usuário | caderno do detetive, um por caso |
| `accusations` | usuário (só leitura; o servidor grava) | respostas + `score` calculado no servidor; `unique(user, caso, tentativa)` |
| `game_saves` | usuário | respostas do quiz editável, checklist de encontros |
| `webhook_events` | só service role | idempotência dos webhooks |

Restrições importantes:
- Evidências na acusação: de 2 a 6, garantido por um `check` no banco, não só na interface.
- Etapa: `current_stage <= max_stage`, as duas entre 1 e 7. O gating é validado no servidor antes de gravar.
- Reiniciar caso: zera `case_progress` e abre `attempt + 1`. A acusação antiga continua no histórico.

### Formato do conteúdo de um caso (resumo do schema Zod)

```ts
Case = {
  slug, number, kind: 'caso' | 'filme', difficulty: 'facil'|'media'|'dificil'|'extremo',
  duration: [min, max], cover, status: 'publicado' | 'em_breve',
  victim: { name, age, photo, facts: {label, value}[] },
  people:   { id, code, name, fullName, age, role, photo, statement, relation, motive, facts[], docIds[] }[],
  scene:    { image, caption, markers: { key: '1'|'A', kind: 'indicio'|'referencia', x, y, evidenceId? }[], extraPhotos[] },
  evidence: { id, code, group: 'fisico'|'midia', title, location, image, body }[],
  documents:{ id, code, group: 'oficial'|'depoimento'|'registro', icon, title, subtitle, date, body /* markdown */ }[],
  timeline: { at /* ISO com fuso do caso */, type: 'registro'|'depoimento'|'documento', text, sources[], people[] }[],
  timelineFilters: { label, from, to }[],
  reflection: string[],
  accusation: { who: Option[], motive: Option[], time: Option[], evidence: { min: 2, max: 6, options: Option[] } },
}
Solution = { who, motive, time, evidence: string[] /* obrigatórias */, resolution /* markdown */, explanations }
```

O script `content:check` confere: todo `sources[]` aponta para um código que existe, todo `docIds[]` existe, todo marcador com `evidenceId` existe, as chaves do gabarito existem nas opções, e cada idioma tem todos os textos.

## API

App Router: páginas são Server Components; mutações são server actions. Toda action começa com `requireAccess()` (sessão + `has_access`).

### F01 Resolver um caso

| método / rota | faz | quem | entrada | saída | tela |
| --- | --- | --- | --- | --- | --- |
| GET `/[locale]/casos` | catálogo | membro | — | cards + progresso do usuário | S01 |
| GET `/[locale]/casos/[slug]` | intro | membro | — | intro + "continuar na etapa N" | S05 |
| GET `/[locale]/casos/[slug]/etapa/[n]` | etapa guiada | membro com `max_stage >= n` (senão redireciona) | — | conteúdo da etapa | S06.1–5 |
| action `markOpened(slug, itemCode)` | marca ficha/evidência/documento como lido | dono | código | contadores | S07–S09 |
| action `advanceStage(slug, n)` | libera a próxima etapa | dono | n | nova etapa | S06 |
| GET `/[locale]/casos/[slug]/acusacao` | assistente de 4 perguntas | membro, `max_stage >= 6` | — | opções (sem gabarito) | S10 |
| action `submitAccusation(slug, answers)` | valida, corrige com `solution.json`, grava, define `status` | dono, uma vez por tentativa | who, motive, time, evidence[] | `{ score, perQuestion }` | S10 |
| GET `/[locale]/casos/[slug]/resolucao` | revelação | só quem tem acusação gravada | — | resolução + explicação por pergunta | S06.7 |
| action `resetCase(slug)` | reinicia | dono | — | progresso zerado, nova tentativa | S06.X |

### F02–F04 Investigação livre, notas, linha do tempo

| método / rota | faz | quem | entrada | saída | tela |
| --- | --- | --- | --- | --- | --- |
| GET `/[locale]/casos/[slug]/dossie` | painel com % revisado | membro | — | seções + contadores | S06.X |
| GET `.../cena`, `.../suspeitos[/id]`, `.../evidencias[/id]`, `.../documentos[/id]` | seções livres + detalhe | membro | — | conteúdo | S06.E/S/V/D, S07–S09 |
| GET `.../linha-do-tempo?pessoa=&faixa=` | timeline filtrada (filtro na URL, dá para compartilhar) | membro | filtros | eventos | S06.T |
| action `saveNotes(slug, body)` | autosave com debounce de ~800 ms | dono | texto ≤ 50k | `updated_at` | S06.N |
| action `appendNote(slug, ref)` | "Anotar" / "+ nota": adiciona uma linha com a referência (`[DOC-04] `) | dono | código | texto novo | S07–S09, S06.T |

### F05 Jogos · F06 Idioma

| método / rota | faz | quem | entrada | saída | tela |
| --- | --- | --- | --- | --- | --- |
| GET `/[locale]/jogos?filtro=` | catálogo com filtros | membro | casal/grupo/+18 | cards | S02 |
| GET `/[locale]/jogos/[slug]` | instruções + jogar | membro | — | conteúdo | S12 |
| action `saveGame(slug, data)` | salva quiz/checklist | dono | json ≤ 20 kB | ok | S12 |
| GET `/[locale]/bonus` | bônus | membro | — | cards | S03 |
| action `setLocale(locale)` | troca idioma e salva no perfil | logado | pt-BR / es | redirect | S05 |

### Conta e acesso

| método / rota | faz | quem | entrada | saída |
| --- | --- | --- | --- | --- |
| GET `/[locale]/entrar` | pede o e-mail, envia link mágico | público | e-mail | "veja seu e-mail" |
| GET `/auth/callback` | troca o código por sessão; liga compras feitas com o mesmo e-mail (`user_id` nulo) | público | code | redirect `/inicio` |
| POST `/api/checkout` | cria Stripe Checkout Session (cartão + Pix) | público | product code, e-mail | URL do Stripe |
| GET `/[locale]/obrigado` | pós-compra: "enviamos seu acesso" | público | session_id | — |
| GET `/[locale]/inicio` | hub | membro | — | contagens + "continuar caso" |

**Webhooks de entrada:** `POST /api/webhooks/stripe` (assinatura verificada), com os eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded` (Pix confirma depois), `charge.refunded` e `charge.dispute.created`. Fluxo: grava em `webhook_events`, cria ou atualiza `purchases`, concede ou revoga `entitlements` e envia o e-mail de acesso. Se trocar para Hotmart/Kiwify, a rota vira `/api/webhooks/hotmart` com a mesma lógica.
**Webhooks de saída:** nenhum.
**Jobs:** `cleanup-webhooks`, Vercel Cron, semanal: apaga `webhook_events` processados com mais de 90 dias.

Só APIs oficiais (Stripe, Supabase, Resend) com as suas chaves. Nada de endpoints do original.

## As partes que mordem

- **Fusos horários:** os horários da trama são ficção. Guarde-os em ISO com o fuso do caso e **exiba sempre no fuso do caso, nunca no do leitor**. Senão, "21:33" vira "00:33" para quem está em Lisboa e o mistério quebra.
- **Idempotência:** o Stripe reenvia webhooks, e o Pix confirma num segundo evento. `unique(provider, event_id)` e `unique(provider, provider_ref)` evitam liberar duas vezes ou mandar dois e-mails.
- **Corrida na acusação:** clique duplo em "Enviar". O `unique(user_id, case_slug, attempt)` faz o segundo insert falhar, e a action devolve o resultado que já foi gravado.
- **Gabarito vazando:** `solution.json` só pode ser importado em código `server-only`. Um teste de build garante que nenhum chunk do cliente contém as chaves da solução.
- **Compra antes da conta:** o webhook chega com um e-mail que ainda não tem usuário. A compra fica com `user_id` nulo e é ligada no primeiro login com o mesmo e-mail (normalizado em minúsculas).
- **Reembolso e chargeback:** revogam o acesso (`entitlements.status = 'revoked'`). Comum em infoproduto com garantia de 7 dias (CDC, art. 49).
- **Autosave de notas:** debounce, e salvar no `beforeunload`/`visibilitychange`. Duas abas abertas: vale a última gravação. Mostre "salvo às HH:MM".
- **Imagens:** as fotos de cena precisam de zoom nítido. Use `next/image` com `sizes` e uma versão grande sob demanda; mantenha cada caso abaixo de ~15 MB.
- **Conteúdo +18:** os jogos +18 ficam atrás de uma confirmação de idade e de um filtro.
- **LGPD:** página "Excluir minha conta". `on delete cascade` em tudo do usuário; `purchases` fica com `user_id` nulo para a contabilidade.
- **E-mail de acesso caindo no spam:** domínio próprio no Resend com SPF, DKIM e DMARC antes do lançamento.
- **Desempenho:** catálogo e casos são estáticos por idioma (ISR). Só o progresso é dinâmico.

## Ordem de construção

1. **Fatia vertical** (feia, mas de ponta a ponta)
   - Telas: S05 → S06.1 → S06.2 → S07 → S10 → S06.7, com **um caso curto de teste** escrito por você (2 suspeitos, 3 documentos).
   - Tabelas: `profiles`, `case_progress`, `accusations`.
   - Rotas: entrar (link mágico), `/casos/[slug]`, `/etapa/[n]`, `submitAccusation`, `/resolucao`.
   - Prova que: o schema Zod funciona, o gabarito fica no servidor e o progresso é salvo.
2. **Obrigatórios** (`must`)
   - Caso: S06.3 cena com hotspots, S08 evidências com zoom, S06.4/S09 documentos, S06.T linha do tempo, S06.N notas, contadores lido/não lido, gating das 7 etapas, "continuar de onde parou".
   - Catálogo e navegação: S01, sidebar, layout mobile.
   - i18n: PT-BR completo e seletor de idioma.
   - Acesso pago: `/api/checkout`, webhook do Stripe, `products`, `purchases`, `entitlements`, `webhook_events`, e-mail de acesso.
3. **Desejáveis** (`should`), depois **opcionais** (`could`)
   - should: S00 hub, S06.X dossiê com %, perguntas de revisão, "Anotar"/"+ nota", reiniciar caso, S02/S12 jogos, progresso sincronizado entre aparelhos.
   - could: bônus (S03), quiz editável (`game_saves`), seção "próximos casos", PWA instalável.
4. **Melhorias do `/replica-entrepreneur`**, quando ele rodar.

Em paralelo, desde o primeiro dia: **escrever casos próprios**. O código fica pronto antes do conteúdo.
