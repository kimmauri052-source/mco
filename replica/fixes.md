# O que a categoria odeia, pede e não resolve, e o que fazer com isso

Data: 26/11/2026 · Arquivos: `replica/reviews.csv` (dados brutos), `replica/feedback.md` (análise automática), `replica/themes.json` (temas).

## Amostra, e o que ela é

- **O original ("Club de Detectives") não tem nenhuma avaliação pública encontrável.** É um infoproduto vendido por anúncio: não está em loja de apps nem em site de avaliações. As buscas pelo nome devolvem só produtos homônimos. **Nada aqui é sobre o original.**
- Por isso, a pesquisa é **da categoria**: produtos em que a pessoa resolve um caso com provas, depoimentos e uma acusação. Ao todo, **570 itens de 9 fontes**:
  - **493 avaliações da App Store** (com nota), lidas pelo feed oficial de avaliações da Apple, dos 8 apps abaixo (até 100 por app, das mais recentes para trás):

    | app | país | avaliações |
    | --- | --- | --- |
    | The Case of the Golden Idol | EUA | 19 |
    | Detective Files: Mystery Cases | EUA | 74 |
    | Murder Mystery Detective Story | EUA | 100 |
    | Cryptic Murder Mystery Story | EUA | 20 |
    | Enigmic: Crime Puzzle Cases | EUA | 100 |
    | Whodunit?: Murder Mystery | EUA | 20 |
    | **ColdTrace: Mistério Criminal** | **Brasil** | 60 |
    | Duskwood: Thriller de detetive | Brasil | 100 |

    O **ColdTrace** é o concorrente mais parecido com o seu produto: jogo de investigação pago, vendido por anúncios no Instagram para o público brasileiro.
  - **77 comentários do Hacker News**, sem nota, lidos pela API oficial de busca (Algolia).
- **Não entraram**, e por quê:
  - **Trustpilot e Reclame Aqui:** os termos desses sites proíbem coleta automatizada, e a leitura manual pelo leitor de páginas foi bloqueada pela rede.
  - **Steam:** o feed oficial recusou pedidos vindos deste servidor.
  - **Críticas de sites de jogos:** também bloqueadas pela rede.
- **Limites da amostra:** os temas foram detectados por palavra-chave, revisados à mão nas citações. As contagens abaixo são de itens que **mencionam** o tema, não de pessoas que reclamam dele. Temas com menos de 5 itens ou uma só fonte estão marcados como **fracos**.
- As avaliações são **pesquisa, não depoimentos**. Nenhuma frase daqui vai para página de venda, anúncio ou loja.

---

## 1. O que eles odeiam

| # | problema | itens | fontes | evidência |
| --- | --- | --- | --- | --- |
| 1 | **Anúncios, energia, moedas e paywall** atrapalham o jogo | 109 (84 com nota ≤ 3) | 10 | "Too many and too long of ads to know if it's a fun game" ([Detective Files](https://apps.apple.com/us/app/id6757855839?see-all=reviews#review-13727671777)) · "It is annoying that for every good move you can make you need to use your jewels, which run out fast." ([Cryptic Murder Mystery](https://apps.apple.com/us/app/id6480405773?see-all=reviews#review-12511366574)) |
| 2 | **Paywall-surpresa no meio do caso:** o anúncio não diz que é pago; na 4ª pergunta pede cartão; não dá para terminar nem um caso | 18 (13 com nota ≤ 3), **17 do Brasil** | 2 | "Jogo péssimo pois não tem aviso nos milhares anúncios do Instagram que o jogo é totalmente pago, você consegue responder 4 pistas apenas até começarem a te cobrar." ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14807266668)) · "eles só deixam vc responder 4 perguntas e depois pede pra pagar, a história super interessante e não deixa completar pelo menos uma!" ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14601656193)) · "Thanks for buying the full game-now buy the full game to continue!" ([Golden Idol](https://apps.apple.com/us/app/id6443831605?see-all=reviews#review-13823690746)) |
| 3 | **Travar sem saída:** chute, sem lógica, "dica" que entrega a resposta | 62 (30 com nota ≤ 3) | 12 | "Guessing Needed — In some there is no logical solution." ([Detective Files](https://apps.apple.com/us/app/id6757855839?see-all=reviews#review-13676018258)) · "You are rarely ever given enough information to actually solve the cases in less you purchase clues or watch the advertisement videosIn which case the clues given are actually the answers rather than hints." ([Murder Mystery Detective Story](https://apps.apple.com/us/app/id1452970820?see-all=reviews#review-8175846151)) |
| 4 | **Cobrança de assinatura:** teste grátis que cobra na hora, valor diferente do anunciado, cobrança que continua | 9 (7 com nota ≤ 3) — **fraco** (algumas citações não são cobrança) | 4 | "O jogo dizia que tinha 3 dias grátis e se não cancelasse durante esse período, seria cobrado o valor, mas fui cobrada no momento da assinatura." ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14644043703)) · "estava para pagar 12 reais e descontou 79 reais do meu cartão!!" ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14601623635)) |
| 5 | **Minijogos e caça-objetos no lugar de investigar** | 32 | 2 (quase todos do Duskwood, BR) | "Não faz sentido os minigames serem tão difíceis para um jogo que se clássica como investigação." ([Duskwood](https://apps.apple.com/br/app/id1479430106?see-all=reviews#review-14350853072)) · "tirem os mini games pelo amor de Deus!!!!!" ([Duskwood](https://apps.apple.com/br/app/id1479430106?see-all=reviews#review-13291510422)) |
| 6 | **Bugs, tela preta, botão que não aparece** | 18 | 9 | "eu chego na pergunta final e não tem onde clicar" ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14243139158)) · "there is no button to press "conclude investigation"" ([Murder Mystery Detective Story](https://apps.apple.com/us/app/id1452970820?see-all=reviews#review-9635724610)) |
| 7 | **Arte feita por IA, sem aviso** | 4 avaliações — **fraco** | 2 apps | "Undisclosed AI Usage — The game is fun but I undownloaded immediately, as I hadn't realized it used generative ai from the ad." ([Enigmic](https://apps.apple.com/us/app/id6763931528?see-all=reviews#review-14810394656)) |
| 8 | **Progresso perdido** | 3 — **fraco** | 2 | "Good game; no cloud backup — I recently got a new phone [...] All my progress is gone." ([Enigmic](https://apps.apple.com/us/app/id6763931528?see-all=reviews#review-14671687308)) |

## 2. O que está faltando (pedido pelo nome)

| # | pedido | itens | fontes | evidência |
| --- | --- | --- | --- | --- |
| 1 | **Mais casos, e saber quando sai o próximo** | 22 | 8 | "Been waiting months for the next case. Guess it's not coming" ([Cryptic](https://apps.apple.com/us/app/id6480405773?see-all=reviews#review-13935704150)) · "it would be nice to know if these are unlockable or coming soon etc" ([Detective Files](https://apps.apple.com/us/app/id6757855839?see-all=reviews#review-14202122505)) |
| 2 | **Ajuda quando trava, sem entregar a resposta** | dentro dos 62 de "travar" | 12 | "Poderia ter mais pistas para ficar um pouco mais fácil" ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14623600868)) · "se vc ficar perdido, as perguntas vão te guiando" (elogio) ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14702713882)) |
| 3 | **Explicar como se chega à conclusão** | 3 avaliações — **fraco** | 2 | "I think the logical explanation should be there that how we could have reached to the conclusion." ([Murder Mystery Detective Story](https://apps.apple.com/us/app/id1452970820?see-all=reviews#review-7796069288)) |
| 4 | **Português de verdade** | 2 — **fraco** | 1 (ColdTrace) | "A proposta é muito boa mas não consegui jogar porque não é traduzido." ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14679932760)) |

## 3. O que ninguém resolve (vira posicionamento)

1. **Quero resolver um caso inteiro antes de decidir pagar** (resumo meu, não citação). 18 itens, quase todos de brasileiros no concorrente mais próximo. As pessoas não reclamam de pagar; reclamam de **descobrir que é pago no meio** e de **não terminar nem um caso**. Exemplo: "Entendo que os desenvolvedores tem o direito de cobrar por seu trabalho" ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14702713882)). E quem acha o preço justo diz isso: "o valor de 50 reais ao ano não é nada absurdo para se pagar pela qualidade e experiência de jogo" ([ColdTrace](https://apps.apple.com/br/app/id6762513021?see-all=reviews#review-14558191604)).
2. **Quero pensar como detetive, não assistir anúncio nem tocar em objeto escondido** (resumo meu, não citação). Anúncios e energia aparecem em 109 itens de 10 fontes; minijogos, em 32. Ao mesmo tempo, o maior elogio da categoria é justamente ter que pensar: "It's not like other games where you don't do anything and the game solves it for you, you have to think" ([Murder Mystery Detective Story](https://apps.apple.com/us/app/id1452970820?see-all=reviews#review-8051931200)).
3. **Jogar junto (casal, amigos):** sinal **fraco e ruidoso**. A palavra-chave "friends" pega muito elogio genérico. O exemplo mais direto: "We love it my besties and I play together and see who solves first. We need new cases though" ([Whodunit?](https://apps.apple.com/us/app/id6605932965?see-all=reviews#review-12197400216)). Não sustenta posicionamento sozinho.

---

## 4. Plano de correções (evidência × custo)

| # | o que fazer | tamanho | quem faz | evidência | situação no clone hoje |
| --- | --- | --- | --- | --- | --- |
| 1 | **Primeiro caso inteiro grátis**, com conta e sem cartão. O pagamento só aparece depois da resolução, nunca no meio de um caso. | M | `/replica-build` + `/replica-backend` (acesso por caso) | paywall-surpresa: 18 itens, 17 BR | hoje tudo fica atrás da compra |
| 2 | **Preço à vista antes de começar:** "R$ X, uma vez, sem assinatura, reembolso em 7 dias com um clique", na página de compra e na intro do caso grátis. Nada de teste grátis que vira cobrança. | S | `/replica-launch` (preço e texto) | paywall-surpresa: 18 · assinatura: 9 (fraco) · anúncios: 109 | o pagamento já é único e o reembolso já é um clique; falta dizer isso cedo e claramente |
| 3 | **Dicas em camadas em cada etapa e pergunta da acusação** (1: para onde olhar; 2: qual prova cruzar; 3: a dedução). Sem custo e sem anúncio. A resolução mostra quantas dicas a pessoa usou. Nunca entrega a resposta de cara. | M | `/replica-build` (+ campo `hints` no formato do caso) | travar: 62 itens, 12 fontes | não existe |
| 4 | **Resolução que mostra o caminho:** cada resposta certa aponta as provas que a sustentam, com link para DOC/EV. | S | `/replica-build` (+ `evidence` por pergunta no `solution.json`) | fraco (3), mas barato e reforça o item 3 | a resolução já explica cada pergunta em texto, sem os links |
| 5 | **Calendário de próximos casos** com data ("Caso #002 · 12/12"), em vez de cards "em breve" genéricos. Aviso por e-mail quando sair um caso novo, só para quem pedir. | S + M | `/replica-build` (datas) + `/replica-backend` (e-mail opcional) | mais casos e "quando sai": 22 itens, 8 fontes | hoje: "Novo caso em breve", sem data |
| 6 | **Arte sem IA não declarada:** ilustração própria. Se algum dia usar IA, avisar na página do caso. | S (decisão) | `/replica-brand` | fraco (4 avaliações, 2 apps) | as ilustrações atuais são vetoriais, feitas à mão no código |
| 7 | **Manter (já é vantagem):** progresso salvo na conta, sem anúncios, sem energia, sem minijogos, interface em português. Isso vira texto de venda, não código novo. | — | `/replica-launch` | anúncios: 109 · minijogos: 32 · progresso perdido: 3 (fraco) | feito |

Os itens **2** (preço e cobrança) e **6** (arte) vão para `/replica-launch` e `/replica-brand`, como manda o skill. Os itens **1, 3, 4 e 5** entraram na `features.csv` com `original = no`.

## 5. Posicionamento

**A. Um caso inteiro de graça, depois um pagamento só** ← **recomendado**
> Para quem gosta de casos criminais e cansou de jogo que trava na quarta pergunta pedindo o cartão, **[nome do app]** deixa você resolver o primeiro caso inteiro de graça e depois libera tudo com um pagamento único, sem assinatura e sem anúncios.
> Evidência: paywall-surpresa, 18 itens (17 do Brasil, no concorrente mais próximo); anúncios e energia, 109 itens em 10 fontes.

**B. Dedução de verdade**
> Para quem quer pensar como detetive e não tocar em objeto escondido nem assistir anúncio, **[nome do app]** é investigação pura: provas, depoimentos, uma linha do tempo e uma acusação, com dicas quando você travar.
> Evidência: travar, 62 itens em 12 fontes; minijogos, 32 itens; anúncios, 109 itens em 10 fontes.

**C. Casos para resolver a dois**
> Para casais e amigos que querem uma noite diferente, **[nome do app]** traz casos para resolver juntos, além de jogos para dois e para o grupo.
> Evidência: **fraca** (jogar junto: sinal ruidoso). Só vale se você mesmo souber, por outros meios, que seu público compra para isso.

**Por que A:**
- É o problema mais concreto e mais brasileiro da amostra. O concorrente direto perde avaliações por isso todos os dias (18 itens entre junho e novembro de 2026).
- O clone já tem metade pronta: pagamento único e reembolso em um clique.
- Combina com B no texto da página: "um caso inteiro de graça, depois tudo por R$ X; dedução de verdade, sem anúncios".

**Cuidados**
- Não usar o nome do original nem o de concorrentes no nome do app, em anúncios ou na loja. Uma página de comparação é assunto para advogado.
- Nenhuma avaliação desta pesquisa vira depoimento.
