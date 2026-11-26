# Preço

## O mercado (lido em 26/11/2026)

| produto | como cobra | preço público oficial | fonte |
| --- | --- | --- | --- |
| **Original ("Club de Detectives")** | área de membros vendida por anúncio (acesso por link) | **não encontrado**: a página de venda não apareceu nas buscas e a área de membros não mostra preço | a conferir com quem viu o anúncio |
| ColdTrace: Mistério Criminal (BR) | grátis para baixar + compra/assinatura dentro do app | download grátis; **valores internos a conferir na loja** | [App Store BR](https://apps.apple.com/br/app/coldtrace-mist%C3%A9rio-criminal/id6762513021) (busca oficial da Apple) |
| The Case of the Golden Idol | grátis para baixar + compra dentro do app | download grátis; valores internos a conferir | [App Store BR](https://apps.apple.com/br/app/the-case-of-the-golden-idol/id6443831605) |
| Silent Evidence | grátis + versão Pro | download grátis; valor da Pro a conferir | [App Store BR](https://apps.apple.com/br/app/silent-evidence/id6784636614) |
| Duskwood | grátis + compras dentro do app | download grátis; valores internos a conferir | [App Store BR](https://apps.apple.com/br/app/duskwood-thriller-de-detetive/id1479430106) |

A busca oficial da Apple informa só o preço de download, e os valores dentro do app aparecem apenas na página da loja, que estava bloqueada para mim. **Antes de fechar o preço, abra as 4 páginas acima no celular e anote os valores na seção "Compras dentro do app".**

**O que os clientes do ColdTrace relataram** (relato de cliente, não preço oficial):
- "Ofertaram um plano de 79,90" ([link](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14807266668))
- "o valor de 50 reais ao ano não é nada absurdo" ([link](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14558191604))
- "não tenho como pagar 80 reais" ([link](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14799792371))

## O que a pesquisa diz sobre preço e cobrança

(de `fixes.md` e `feedback.md`; 570 itens da categoria)

- **Anúncios, energia e moedas:** 109 itens em 10 fontes. É a maior reclamação da categoria.
- **Paywall-surpresa:** 18 itens, 17 do Brasil. O problema não é cobrar; é não avisar e travar no meio do caso.
- **Assinatura e cobrança:** 9 itens, sinal **fraco**. Exemplos: "teste grátis" que cobra na hora, valor diferente do anunciado, cobrança que continua.
- **Quem acha o preço justo também existe:** o "50 reais ao ano não é nada absurdo" acima. A amostra não permite medir disposição a pagar com precisão.

## O modelo

- **Uma faixa só: "Acesso vitalício"**, pagamento único, todos os casos de hoje e os que vierem. Sem plano mensal, sem anual, sem faixas por "nível". Três faixas não fazem sentido com 1 caso no catálogo, e assinatura é justamente o que a categoria odeia.
- **Gratuito: o primeiro caso inteiro, quando houver 3 ou mais casos** (`fixes.md` #1). Antes disso, dar o único caso de graça seria dar o produto inteiro.
- **A cobrança já está resolvida no produto:**
  - pagamento único pelo Stripe Checkout, com preço vindo do banco e nunca do navegador;
  - **reembolso em um clique por 7 dias**, na Conta;
  - nenhuma renovação, então não existe "e-mail de renovação" nem cobrança surpresa;
  - e-mail de confirmação de acesso depois do pagamento.

## O preço: decisão sua

O banco está com **R$ 47,90 provisório** (`supabase/seed.sql`).

**Minha recomendação: lançar a R$ 39,90.**
- fica abaixo dos ~R$ 50–80 que clientes do concorrente relatam pagar **por ano**, sendo uma cobrança **única**;
- é fácil de pagar por Pix por impulso.

**Isso é um palpite fundamentado, não um dado.** Valide com as 10 primeiras pessoas (ver `launch-plan.md`). Se ninguém hesitar no preço, ele está baixo.

**Para mudar:** edite `supabase/seed.sql`, ou rode `update products set price_cents = 3990 where code = 'acesso-vitalicio';` no Supabase. A página de venda, a de compra e o Checkout leem o valor de lá.

## O que criar no Stripe (você cria; eu não mexo nas suas contas)

- **Produto e preço:** não é obrigatório criar Price no Stripe. O app monta o item do Checkout na hora, com nome e valor do banco (`price_data`). Se quiser relatórios por produto, crie um Product "Lacre · Acesso vitalício" só para organizar.
- **Meios de pagamento** (Settings → Payment methods): **cartão** e **Pix**, se a sua conta aceitar. Confirme antes de lançar: a página diz "Cartão ou Pix", e se o Pix não estiver ativo, essa frase precisa sair (`landing.priceNote` e `buy.methods`).
- **Webhook** com os 5 eventos listados em `backend.md`.
- **Moeda:** BRL. O Checkout abre em português ou espanhol, conforme o idioma.
