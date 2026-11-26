# Backend

Projeto: `/home/user/clube`. Supabase (Postgres + Auth), Stripe Checkout (pagamento único, cartão e Pix), Resend e Vercel Cron.

## Como o app escolhe o modo

| variáveis presentes | dados | login | uso |
| --- | --- | --- | --- |
| nenhuma | arquivo `.data/store.json` | id anônimo em cookie, todo mundo tem acesso | desenhar e testar telas |
| `DATABASE_URL` + `ALLOW_DEV_LOGIN=1` | Postgres local | entra direto pelo e-mail, sem envio | teste local de ponta a ponta |
| `DATABASE_URL` + Supabase | Supabase | link mágico por e-mail | **produção** |

O modo é decidido em `src/lib/env.ts`. Em produção (`VERCEL_ENV=production` ou `APP_ENV=production`), o app se recusa a subir sem Supabase e sem `DATABASE_URL`, e recusa o login de desenvolvimento.

## O que foi testado (26/11/2026, Postgres 16 local + build de produção)

- **`npm run test:rls`, 24 de 24.** Um segundo usuário não lê, não altera e não apaga nada do primeiro. Ninguém consegue conceder acesso a si mesmo, gravar a própria pontuação ou forjar uma compra. Um visitante anônimo só vê os produtos à venda. Também testados: a compra feita antes de a conta existir é ligada no primeiro login; excluir a conta apaga tudo do usuário e anonimiza a compra; o limite de tentativas funciona.
- **`npm run test:webhook`, 12 de 12.** Os eventos foram assinados de verdade com o SDK do Stripe e enviados ao servidor local. Verificado:
  - assinatura inválida é recusada;
  - pagamento com cartão libera o acesso;
  - evento repetido não duplica nada (nem a compra, nem o e-mail);
  - Pix pendente não libera; libera quando é confirmado;
  - reembolso e contestação revogam o acesso;
  - evento atrasado não reabre uma compra reembolsada;
  - evento com erro devolve 500 e fica registrado como falha.
- **Navegador, 15 de 15.**
  - Login com volta à página pedida.
  - O comprador sem conta entra e a compra é ligada à conta.
  - Progresso, notas e acusação gravados no Postgres; a acusação errada é corrigida no servidor.
  - Quem não comprou vai para a página de compra e não abre nada do caso.
  - Excluir a conta exige digitar o próprio e-mail. Depois de sair, as páginas pedem login de novo.
  - A limpeza agendada exige o segredo.
- O modo sem banco continua passando nos testes de fluxo e de teclado da etapa de construção.

**O que ainda não foi testado, por falta de contas e chaves:**
- o envio real do link mágico pelo Supabase;
- a criação real de uma sessão no Stripe Checkout;
- o envio real de e-mail pelo Resend.

O código usa as APIs oficiais. Teste esses três com as suas chaves de teste antes do `/replica-deploy`.

## O que você precisa criar (eu não crio contas nem digito chaves)

1. **Supabase.** Crie o projeto (região São Paulo, `sa-east-1`) e copie as chaves para `.env.local` (modelo em `.env.example`).
   - Migrações: `DATABASE_URL=<conexão direta, porta 5432> npm run db:seed`. Isso aplica `supabase/migrations/*` e o produto inicial. **Defina o preço** em `supabase/seed.sql`: está R$ 47,90 provisório.
   - No app, use em `DATABASE_URL` o **pooler em modo transação** (porta 6543).
   - Authentication → URL Configuration: Site URL = seu domínio. Em Redirect URLs, adicione `https://seudominio/auth/confirm` e `http://localhost:3000/auth/confirm`.
   - Authentication → Email Templates → Magic Link: troque o link por `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Assim o link funciona mesmo aberto em outro aparelho. Sem essa troca, ele só funciona no mesmo navegador. Reescreva também o texto do e-mail em português.
   - Authentication → SMTP: use o SMTP do Resend com o seu domínio. O remetente padrão do Supabase tem limite baixo de envios por hora e não serve para produção.
   - Backups: confira em Database → Backups se o seu plano inclui backup diário. Se não incluir, ative um plano que tenha ou agende um `pg_dump`.
   - Opcional: como o app não usa a Data API (REST) do Supabase, você pode desativá-la. As permissões já estão reduzidas ao mínimo.
2. **Stripe** (modo de teste):
   - Copie `sk_test_…`.
   - Em Developers → Webhooks, crie o endpoint `https://seudominio/api/webhooks/stripe` com os eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded` e `charge.dispute.created`. Copie o `whsec_…`.
   - Para testar localmente: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
   - **Pix:** ative em Settings → Payment methods. O Pix só aparece para contas Stripe que o aceitam (em geral, contas brasileiras); confirme no seu painel.
3. **Resend:** verifique o domínio (SPF, DKIM, DMARC), crie a chave e defina `EMAIL_FROM`.
4. **Vercel:** defina `CRON_SECRET`. O `vercel.json` agenda a limpeza diária às 06:17 UTC.

## Decisões em relação ao skill

- **Pagamento único, não assinatura.** O produto é acesso vitalício. Por isso não há `customer.subscription.*`, `invoice.payment_failed` nem Customer Portal. Os eventos tratados são os da tabela acima, incluindo os do Pix, que confirma depois.
- **Cancelamento:** como não há assinatura, não há o que cancelar. O reembolso de 7 dias (CDC, art. 49) é **um clique** na Conta (`src/lib/refund.ts`). O servidor confere dono, status e prazo e chama `refunds.create` com chave de idempotência por compra. O acesso é revogado na hora, e o webhook `charge.refunded` confirma depois sem duplicar.
- **Login só por link mágico, sem senha.** Não há senha para recuperar, e o e-mail fica verificado pelo próprio link. Não há OAuth (Google ou Apple), porque o original não mostrou isso. Se você quiser, precisa criar os seus próprios apps de OAuth.
- **Papéis e equipes:** não existem no recon, então não foram criados.
- **O banco é acessado pelo servidor como o usuário logado.** `asUser()` define o papel `authenticated` e o `sub` do JWT, exatamente como o Supabase faz, então o RLS vale também dentro do servidor. Só três coisas rodam como dono do banco: o webhook, a gravação da acusação corrigida e as tarefas agendadas.
- **Compra antes da conta:** o webhook grava a compra com o e-mail. Se já existe usuário com esse e-mail, o acesso sai na hora. Se não, a função `claim_purchases()` liga a compra no primeiro login; o e-mail vem do JWT, que só existe depois de o e-mail ser verificado.

## Tarefas agendadas

| tarefa | quando | o que faz |
| --- | --- | --- |
| `/api/cron/cleanup` | diário, 06:17 UTC | apaga webhooks processados há 90+ dias e janelas de limite antigas; avisa no log se há falhas paradas há 1+ dia |

**Falhas de webhook:** ficam em `webhook_events`, com `processed_at` nulo e o motivo em `error`. O Stripe tenta de novo sozinho por até 3 dias. Para ver as falhas: `select event_id, error, created_at from webhook_events where processed_at is null and error is not null;`

## Integrações

Nenhuma no recon (sem calendário ou Google). Só Stripe, Supabase e Resend, todos por API oficial, com as suas chaves.

## Lista de segurança

- [x] Segredos só em variáveis de ambiente; `.env*` no `.gitignore` (exceto `.env.example`); nenhum segredo nem código de servidor nos arquivos do navegador (conferido em `.next/static`).
- [x] Entradas validadas no servidor com Zod: e-mail, acusação, notas (até 50 mil caracteres), jogos (até 20 kB), slugs, códigos e o destino depois do login (aceita só caminhos internos).
- [x] Autorização em toda leitura e escrita (RLS + permissões mínimas), testada com um segundo usuário.
- [x] Limite de tentativas: login (3 por e-mail e 10 por IP a cada 10 minutos, além do limite do próprio Supabase) e checkout (10 por IP a cada 10 minutos). O IP é guardado só como hash.
- [x] Webhook verifica a assinatura e é idempotente.
- [x] Uploads: não existem (as imagens fazem parte do conteúdo, no repositório).
- [x] Nada de dados de usuário em URLs ou logs. Os logs mascaram o e-mail; o e-mail de acesso não leva o e-mail na URL.
- [x] Dependências auditadas: `npm audit` com 0 vulnerabilidades, depois de atualizar o Zod para 4.6.6 (havia uma falha de memória com listas enormes).
- [x] Política de privacidade lista Supabase, Stripe, Resend e Vercel. **É um modelo:** revise com quem cuida do jurídico.
- [x] Cabeçalhos: `X-Frame-Options: DENY`, `nosniff` e `Referrer-Policy`. Cookies de sessão `httpOnly` e `sameSite=lax`.
- [ ] Testar com as chaves reais (Supabase, Stripe e Resend), em modo de teste.
- [ ] Backups diários confirmados no painel do Supabase.

## Comandos

```bash
npm run db:migrate     # aplica migrações pendentes (DATABASE_URL)
npm run db:seed        # migrações + produto inicial
npm run db:local       # SÓ banco local: cria o "auth" de teste + migrações + seed
npm run test:rls       # regras de acesso com dois usuários (banco local)
npm run test:webhook   # eventos do Stripe assinados contra o servidor local
npm run test:e2e       # suíte completa (usa o Stripe simulado e2e/stripe-mock.mjs)
```

`STRIPE_API_BASE` aponta o SDK do Stripe para o simulador. Só funciona fora de produção e nunca deve estar definida no servidor real.
