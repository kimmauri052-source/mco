# Plano de lançamento

## 0. O que precisa estar pronto antes (bloqueia o lançamento)

| item | situação | quem faz |
| --- | --- | --- |
| Testar com as **chaves reais de teste**: link mágico, Checkout com o cartão `4242…`, cartão recusado `4000 0000 0000 0002`, Pix, e-mail de acesso, excluir conta (casos manuais em `test-plan.md`) | pendente | você cria as contas; eu acompanho |
| **Pelo menos 3 casos originais** | 1 pronto | escrita (o formato e a validação já existem) |
| **Primeiro caso grátis** (`fixes.md` #1) | não construído | `/replica-build` + `/replica-backend` |
| Marca: **INPI** (classes 9 e 41), **domínio**, perfis no Instagram e no TikTok | a rodar (`brand.md`) | você, de preferência com um advogado de marcas |
| Confirmar se o **Pix** está ativo no Stripe (ou tirar "Pix" da página) | a conferir | você |
| **Política de privacidade** revisada por alguém do jurídico | modelo pronto em `/privacidade` | você |
| **Medição e erros** no ar: Vercel Analytics, ou Plausible (sem cookies), mais Sentry para erros | não construído | `/replica-deploy` |
| **Preço final** (`pricing.md`) | R$ 47,90 provisório | você |

## 1. Lista de espera (antes do lançamento)

- Reaproveitar o item 5 de `fixes.md`: um campo **"Me avise quando sair um caso novo"** na página de venda e no fim da resolução. É uma tabela de e-mails com consentimento explícito, mais o envio pelo Resend. A pessoa sai com um clique. Ainda **não construído**.
- Até ele existir, a página de venda funciona sem lista de espera: o botão leva direto à compra.

## 2. Onde está o público insatisfeito com a categoria

A pesquisa (`fixes.md`) mostra onde as pessoas reclamam, **não** onde dá para falar com elas:
- **avaliações da App Store dos concorrentes:** não há como responder nem contatar, e não se deve tentar;
- **Instagram e TikTok**, onde o concorrente brasileiro anuncia: as reclamações citam "os milhares anúncios do Instagram";
- **comunidades de jogos de tabuleiro e de dedução no Brasil** (fóruns e grupos de jogos de mistério e de "detetive");
- **perfis e grupos de true crime em português.**

**Regras:**
- nada de citar ou marcar concorrentes;
- nada de responder avaliações deles;
- nada de avaliação ou comentário falso, em lugar nenhum: além de errado, é ilegal em vários lugares;
- anúncio, só com conteúdo do próprio Lacre: o print real e a frase do destaque.

## 3. O primeiro post

O público é brasileiro e o produto está em português. Por isso, Hacker News e Product Hunt **não** são o primeiro canal: lá a audiência é de língua inglesa.

**Comece por um post curto nas comunidades acima, abrindo pela correção, não pelo produto.** Rascunho:

> Fiz um jogo de investigação em português sem anúncio, sem moeda e sem assinatura: um pagamento libera tudo, e dá para pedir o reembolso em um clique em 7 dias. Você lê o dossiê, cruza depoimentos com registros e acusa. Procuro 10 pessoas que gostam de casos criminais para jogar o primeiro caso e me dizer onde travaram.

Se um dia sair a versão em inglês, um "Show HN" com o mesmo começo ("deduction mystery, one payment, no ads, no energy") faz sentido.

## 4. As 10 primeiras pessoas (por conversa direta, não por anúncio)

**Quem:** quem gosta de true crime, de jogos de mistério ou de jogos de tabuleiro de dedução. Amigos de amigos servem; família não, porque é gentil demais.

**Como:**
1. Uma chamada de vídeo de 30 minutos; a pessoa compartilha a tela e joga o primeiro caso. **Você não ajuda**, só observa.
2. Anote onde ela trava, o que relê e quanto tempo leva. É isso que decide se as **dicas** (`fixes.md` #3) são prioridade.
3. No fim, 4 perguntas:
   - "Onde você travou?"
   - "Teve alguma resposta que pareceu chute?"
   - "Quanto você pagaria pelos próximos casos? Uma vez, ou por mês?" (valida o preço de `pricing.md`)
   - "O que fez você quase desistir?"
4. Peça autorização **por escrito** para usar uma frase dela na página. Só assim nasce uma seção de prova social.

**Meta para seguir em frente:** pelo menos 7 das 10 chegam à resolução sem ajuda, e pelo menos metade diz um preço igual ou maior que o escolhido.

## 5. Depois do lançamento: o que medir

- **Funil:** visita à página → começar o caso → chegar à etapa 5 → enviar a acusação → comprar. O momento mais importante é **resolução → compra**, que é o desenho do "primeiro caso grátis".
- **Reembolsos:** quantos e com que motivo. O botão hoje não pede motivo; vale acrescentar um campo opcional.
- **Erros:** pelo Sentry. Antes de lançar, a meta é zero erro 5xx nos fluxos principais.

## Anúncio das lojas (`listing.json`)

Pronto para quando houver versão para iPhone ou Android. Hoje o Lacre é um site e não precisa de loja. `listing.py`: **0 erros**, 1 aviso falso (o verificador parte "dedução" no "ç" e acusa o pedaço "o" como repetido). Antes de enviar a uma loja, falta preparar:
- prints nos tamanhos atuais (confira no App Store Connect e no Play Console);
- rótulos de privacidade e o formulário de segurança de dados;
- URLs de suporte e de privacidade;
- classificação etária (há jogos para grupo);
- uma conta de demonstração para a revisão.
