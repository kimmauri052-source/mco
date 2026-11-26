# Checklist de publicação: Lacre

Data: 26/11/2026 · Base: branch `replica/deploy` (sobre `532d3a2`) · **Autorização para publicar: ainda não. A publicação está bloqueada (ver abaixo).**

## Veredito: **NÃO PUBLICAR AINDA**

**O que bloqueia:**
1. **Item obrigatório não concluído:** o acesso pago nunca foi testado com chaves reais (`parity.py`: 19 de 20 obrigatórios).
2. **Contas que só você pode criar:** Supabase, Stripe e Resend de produção, e o domínio.
3. **Condições do `launch-plan.md`:** pelo menos 3 casos e o caso grátis, marca no INPI, Pix confirmado.

Pela regra do skill, qualquer falha impede a publicação, e nada vai ao ar sem o seu "pode ir".

## Verificações prévias (todas precisam passar)

| verificação | resultado | evidência |
| --- | --- | --- |
| testes de ponta a ponta | ✅ **63 de 63** | `npx playwright test`: o build de produção roda contra Postgres local e Stripe simulado; cada teste também falha com erro de console, resposta 5xx ou violação de acessibilidade (axe) |
| sem bugs S1 ou S2 abertos | ✅ 0 abertos (5 corrigidos) | `replica/bugs.md` |
| paridade: todos os obrigatórios | ❌ **19 de 20**, nota de funcionalidades 98,1 | falta "Acesso pago" testado com chaves reais |
| varredura da marca | ✅ limpa (saída 0) | `sweep.py`: "Clean. Nothing of the original's name, domain or colours found." |
| anúncio das lojas | ✅ 0 erros (1 aviso falso: o verificador parte "dedução" no "ç") | só vale quando houver app de loja |
| build de produção | ✅ (conteúdo validado dentro do build) | `npm run build` |
| privacidade e termos no ar, com todos os operadores | ✅ `/privacidade` lista Supabase, Stripe, Resend e Vercel (hospedagem + Analytics sem cookies); `/termos` criado nesta etapa. **Os dois são modelos: revisar com quem cuida do jurídico.** | teste L-H2 |
| aviso de cookies | ✅ não é necessário: só há cookies essenciais (sessão e idioma), e o Vercel Analytics não usa cookies | — |
| exclusão de conta funciona | ✅ no modo local (F09-H1); no Supabase real é o caso manual F09-M1 | `test-plan.md` |
| ícone, títulos, imagem social, e-mails e ícone de app são da marca | ✅ conferido a olho em `/replica-brand` | `brand.md` |
| regras de acesso (RLS) com 2º usuário | ✅ 24 de 24 | `npm run test:rls` |
| dependências | ✅ 0 vulnerabilidades | `npm audit --omit=dev` |

## O que ficou pronto no código nesta etapa

- **`/api/health`:** responde 200 quando o app e o banco estão no ar, 503 quando o banco cai. Serve para os monitores de disponibilidade (teste F09-H4).
- **Migrações no deploy** (`npm run vercel-build` → `scripts/vercel-build.sh`):
  - **produção:** roda as migrações e o seed com `MIGRATION_DATABASE_URL` (conexão direta). **Sem essa variável, o deploy para.**
  - **prévias:** só migram se tiverem um `MIGRATION_DATABASE_URL` próprio (banco de staging). Nunca tocam no de produção.
  - simulado aqui nos dois casos.
- **Vercel Analytics** (sem cookies) no layout: não faz nada fora da Vercel.
- **Página `/termos`** e link no rodapé.

## Produção: passo a passo (você faz as contas; eu não compro, não digito cartão nem senha)

### 1. Banco (Supabase): um projeto de **produção** separado
- Crie um projeto novo, só para produção (região `sa-east-1`). **Não use o projeto de teste.**
- **Backups:** confira em Database → Backups se o plano faz backup diário.
- Configure Auth exatamente como em `backend.md`: Site URL, Redirect URLs com `https://SEU-DOMINIO/auth/confirm`, modelo do link mágico com `token_hash` e SMTP pelo Resend.

### 2. Variáveis na Vercel (Settings → Environment Variables, ambiente **Production**)

| variável | de onde vem |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://SEU-DOMINIO` (sem barra no fim) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase de produção → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase de produção → API (**secreta**) |
| `DATABASE_URL` | pooler em modo transação, porta 6543 (**secreta**) |
| `MIGRATION_DATABASE_URL` | conexão direta, porta 5432 (**secreta**) |
| `STRIPE_SECRET_KEY` | **chave live** `sk_live_…` (**secreta**) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` do endpoint de produção |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend; `EMAIL_FROM="Lacre <acesso@SEU-DOMINIO>"` |
| `CRON_SECRET` | texto aleatório longo |
| **nunca em produção** | `ALLOW_DEV_LOGIN`, `DEV_SESSION_SECRET`, `STRIPE_API_BASE` (o app recusa o login de desenvolvimento e ignora o Stripe simulado em produção, mas não os coloque lá) |

Nas **prévias** (ambiente Preview), use o Supabase e o Stripe **de teste**, nunca os de produção.

### 3. Stripe em modo live
- Ative a conta para receber pagamentos (dados da empresa e conta bancária).
- Settings → Payment methods: **cartão** e **Pix**, se disponível. Se o Pix não aparecer, tire "Pix" dos textos `landing.priceNote` e `buy.methods`.
- Developers → Webhooks → endpoint `https://SEU-DOMINIO/api/webhooks/stripe` com os 5 eventos de `backend.md`. Copie o `whsec_…`.
- Não precisa criar Price: o Checkout usa o preço da tabela `products`. **Defina o preço final antes** (`pricing.md`).
- **Teste real:** faça uma compra de verdade com o seu cartão e depois use **"Pedir reembolso"** na Conta. Confira que o acesso abre e fecha.

### 4. E-mail (Resend)
- Adicione e verifique o domínio no Resend. Ele mostra os registros exatos a criar no seu DNS (abaixo).

### 5. Hospedagem (Vercel)
- Importe o repositório `kimmauri052-source/mco`. Framework: Next.js. O comando de build é o padrão: a Vercel usa `vercel-build` automaticamente.
- **Antes, junte os branches no `main`:** `replica/diff` → `build-gaps` → `entrepreneur` → `brand` → `launch` → `deploy`. Cada um parte do anterior, então basta juntar o `replica/deploy`, que já contém todos. A Vercel publica o `main` e cria prévias para os pull requests.
- O agendamento de limpeza (`vercel.json`) passa a valer sozinho.

## Domínio (depois que você comprar)

Os valores exatos aparecem na Vercel (Settings → Domains) e no Resend. Esta é a forma típica:

| tipo | nome | valor |
| --- | --- | --- |
| A | @ | IP que a Vercel mostrar para domínio raiz (hoje costuma ser `76.76.21.21`; **use o da tela**) |
| CNAME | www | `cname.vercel-dns.com` (ou o alvo que a Vercel mostrar) |
| TXT | (se a Vercel pedir) | valor de verificação da Vercel |
| TXT (SPF) | o subdomínio que o Resend indicar | valor do Resend |
| TXT ou CNAME (DKIM) | o nome que o Resend indicar | valor do Resend |
| TXT (DMARC) | `_dmarc` | `v=DMARC1; p=none; rua=mailto:SEU-EMAIL@SEU-DOMINIO` → depois de 2 a 4 semanas de relatórios limpos, troque para `p=quarantine` |

- **Endereço principal:** use o domínio raiz (`SEU-DOMINIO`) e redirecione o `www` para ele, na Vercel, em Domains → Redirect.
- **HTTPS:** a Vercel emite o certificado sozinha. Confira o cadeado depois que o DNS propagar.

## Vigiar o funcionamento

| o quê | como | quem configura |
| --- | --- | --- |
| erros | **Sentry:** `npx @sentry/wizard@latest -i nextjs` no projeto. Ele pede login e cria o DSN (`NEXT_PUBLIC_SENTRY_DSN`). | você roda o wizard; eu ajusto o código depois |
| disponibilidade | monitor gratuito (UptimeRobot ou Better Stack) a cada 5 minutos em `https://SEU-DOMINIO/pt-BR` e em `https://SEU-DOMINIO/api/health` (espera 200) | você |
| alertas | os monitores e o Sentry mandando e-mail e notificação no celular | você |
| visitas | Vercel → Analytics → Enable (já está no código, sem cookies) | você |
| registros | Vercel → Logs (guarda alguns dias no plano grátis; para mais, Log Drains) | — |
| fluxo principal no ar | depois de publicar: entrar → comprar → resolver → reembolsar, **no computador e no seu celular** | eu no computador, você no celular |

## Primeira semana: o que olhar

- **Webhooks com falha:** `select event_id, error from webhook_events where processed_at is null and error is not null;` Deve dar zero.
- **Funil:** visita → começar o caso → enviar a acusação → comprar. Onde as pessoas param.
- **Reembolsos:** quantos e quando. Muitos em menos de 1 hora indicam expectativa errada na página de venda.
- **E-mails de acesso:** chegando? Peça às primeiras pessoas para olharem o spam.
- **Erros 5xx e `/api/health`:** zero quedas.
- **Login:** quantas pessoas pedem o link e quantas entram de fato. Se a diferença for grande, revisar o modelo do e-mail e o SMTP.

## Celular

Não se aplica: o Lacre é um site responsivo, testado a 390 e 412 px. Lojas de app ficam para depois; o anúncio já está pronto em `replica/launch/listing.json`.
