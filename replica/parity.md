# Paridade: clone × original

Build: `c609188` (mais a correção da matriz neste commit) · Data: 26/11/2026 · Ferramentas: `parity.py` e `imgdiff.py` do replica-diff.

## Veredito: **ainda não pode ir ao ar**

Faltam 2 itens obrigatórios (os dois do pagamento). Não há bugs S1 nem S2 abertos.

| | nota |
| --- | --- |
| **Geral** (funcionalidades + layout) | **82,9 / 100** |
| **Funcionalidades** | **96,2 / 100**: 31 itens contados, 18 de 20 obrigatórios prontos |
| **Layout** (média de 24 telas) | **29,5 / 100** |
| Bugs abertos | 0 (5 corrigidos, ver `bugs.md`) |

Mais importante é a nota de funcionalidades: o membro consegue fazer tudo o que fazia no original, menos o que depende do pagamento real. A nota de layout é baixa por dois motivos de pesos diferentes, explicados abaixo. Não convém perseguir o visual do original de qualquer forma: ele é a identidade visual deles e muda no `/replica-brand`.

## O que falta (por ordem de construção)

1. **[obrigatório] Acesso pago:** parcial. Checkout, webhook e link mágico estão prontos e testados localmente com eventos assinados, mas ainda não com as chaves reais (Supabase, Stripe, Resend). Depende de você criar as contas de teste.
2. **[obrigatório] Reembolso em 7 dias:** parcial. O webhook já revoga o acesso, mas o pedido ainda é feito por e-mail. Falta um botão "Pedir reembolso" que chame a API de reembolso do Stripe dentro do prazo.

Fora da conta de propósito (`skip`):
- conteúdo do original;
- casos que imitam filmes reais (risco de propriedade intelectual);
- resumos de livros protegidos;
- a marca do original.

A favor do clone, sem contar ponto: o progresso fica salvo na conta e funciona em qualquer aparelho.

## Layout, tela a tela

Os prints são do mesmo tamanho (1280×900), no mesmo estado (logado, com acesso, caso começado do zero). O diff compara a estrutura pelos contornos, não pelas cores. As imagens do diff ficaram **fora do repositório**, porque são feitas a partir dos prints do original; aqui só entram os números (`replica/diffs/*.json`).

| tela | nota | onde mais difere |
| --- | --- | --- |
| S00 Início | 11,4 | centro, baixo à esquerda |
| S01 Casos | 19,3 | centro, baixo à esquerda |
| S02 Jogos | 13,8 | centro, baixo à esquerda |
| S03 Bônus | 15,7 | topo, baixo à esquerda |
| S05 Intro do caso | 41,3 | meio à esquerda, baixo |
| S06.1 Etapa 1 | 36,0 | centro, topo à esquerda |
| S06.2 Etapa 2 | 25,3 | centro, topo |
| S06.3 Etapa 3 | 18,9 | centro |
| S06.4 Etapa 4 | 27,1 | centro, baixo à esquerda |
| S06.5 Etapa 5 | 22,4 | centro, topo à direita |
| S06.X Dossiê | 31,9 | centro, topo |
| S06.E Cena | 29,9 | centro, baixo à esquerda |
| S06.S Suspeitos | 29,3 | centro, baixo à esquerda |
| S06.V Evidências | 32,5 | centro, topo à direita |
| S06.D Documentos | 38,7 | centro, topo à direita |
| S06.T Linha do tempo | 41,6 | centro, topo à direita |
| S06.N Notas | 33,7 | meio à direita e à esquerda |
| S06.6 Aviso da acusação | 38,7 | topo à direita e à esquerda |
| S07 Ficha do suspeito | 40,0 | centro, meio à direita |
| S08 Evidência | 19,9 | centro, topo à esquerda |
| S09 Documento | 38,6 | centro |
| S10 Acusação (pergunta 1) | 39,8 | topo à direita, meio à esquerda |
| S10 Acusação (pergunta 4) | 37,8 | meio à direita e à esquerda |
| S12 Jogo | 23,9 | centro, baixo à esquerda |

**Por que a nota é baixa** (conferi visualmente lado a lado em S00, S06.2 e S10):

1. **Diferença de estrutura real (vale corrigir):**
   - **Modo focado nas etapas:** no original, as etapas guiadas e a acusação ocupam a tela inteira, sem barra lateral, com o botão "Expediente" no cabeçalho e o botão principal fixo no rodapé. A barra lateral só aparece na consulta livre. No clone ela aparece em todas as telas do caso. Isso explica boa parte da diferença em S06.1–5 e S10. Meu recon não registrou esse detalhe.
   - **Início:** no original, "Casos" é um card grande com foto, e os outros três são menores abaixo. No clone, os três cards são iguais e pequenos. O original dá mais peso ao produto principal.
2. **Diferença de conteúdo (não é problema de estrutura):**
   - o original usa fotografias, o clone usa ilustrações chapadas, e foto tem muito mais contorno;
   - o original tem 22 casos e 16 jogos no catálogo, o clone tem 1 caso e 4 jogos. S00–S03 e S08 caem sobretudo por isso.

## Comportamento, fluxo a fluxo

| fluxo | original | clone | decisão |
| --- | --- | --- | --- |
| F01 resolver caso | ~18 cliques do início ao envio (estimativa pelo recon) | 19: um a mais na confirmação de envio | **manter**: o envio é definitivo |
| F01 etapas guiadas | modo focado, sem barra lateral, botão fixo no rodapé | barra lateral sempre visível; botão no fim do conteúdo | **corrigir**: item 3 abaixo |
| F01 acusação | opções e valores no navegador (`pilar`, `m1`…); dá para descobrir a resposta | correção só no servidor; o gabarito nunca vai ao navegador | **manter** (melhor) |
| F01 resolução | não vista (bloqueada no original) | nota de 0 a 4, explicação por pergunta, "Jogar de novo" | manter |
| F01 / F03 o que é lembrado | progresso e notas "guardados neste dispositivo" | salvos na conta, com rascunho local como reserva | **manter** (melhor: funciona em qualquer aparelho) |
| F02 investigação livre | dossiê com % e "Reiniciar caso" | igual | — |
| F04 linha do tempo | filtros por pessoa e horário | igual, com o filtro na URL (dá para compartilhar) e horários fixos no fuso da história | manter |
| F06 idioma | seletor ES/PT-BR na intro do caso | seletor em todo o app, lembrado entre visitas | manter |
| Acesso | a área de membros abriu direto, sem login visível | login por link mágico + compra | **manter**: o produto é pago |
| Erros | não observado | mensagens próprias (link expirado, excesso de tentativas, pagamento não configurado, falta de internet) | — |
| E-mails | não observado | e-mail de acesso após a compra | testar com o Resend real |
| Livros | 10 resumos de obras protegidas | não existe | **manter fora** (direitos autorais) |

## As 5 próximas coisas a fazer

1. **Testar o pagamento com as chaves de teste reais** (Supabase, Stripe, Resend): fecha o 1º obrigatório. Depende de você criar as contas; o roteiro está em `backend.md` e nos casos manuais de `test-plan.md`.
2. **Botão "Pedir reembolso"** na Conta, dentro dos 7 dias, chamando a API de reembolso do Stripe: fecha o 2º obrigatório e deixa o cancelamento em um clique.
3. **Modo focado nas etapas e na acusação:** esconder a barra lateral, pôr o botão "Dossiê" no cabeçalho e fixar o botão principal no rodapé. É a maior diferença de estrutura que sobrou.
4. **Início com hierarquia:** "Casos" em destaque, com "continue de onde parou" dentro do card, e os outros menores.
5. **Mais casos originais:** o catálogo com 1 caso contra 22 é a maior diferença que o cliente vai sentir. É trabalho de escrita, não de código, porque o formato e a validação já existem.

Depois disso: `/replica-build` para os itens 2 a 4. Com os obrigatórios fechados, `/replica-entrepreneur`, para o clone ser **melhor** que o original e não só igual.
