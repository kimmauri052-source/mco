# Paridade: clone × original

Atualizado em 26/11/2026, depois do `/replica-build` das lacunas (branch `replica/build-gaps`). Ferramentas: `parity.py` e `imgdiff.py` do replica-diff.

## Veredito: **ainda não pode ir ao ar, por um único item**

Falta 1 item obrigatório: testar o pagamento com as **chaves reais**. Ele depende de você criar as contas de teste. Não há bugs S1 nem S2 abertos.

| | agora | antes |
| --- | --- | --- |
| **Geral** (funcionalidades + layout) | **84,6 / 100** | 82,9 |
| **Funcionalidades** | **98,1 / 100**: 19 de 20 obrigatórios | 96,2: 18 de 20 |
| **Layout** (média de 24 telas) | **30,5 / 100** | 29,5 |
| Testes automáticos | **57 de 57** | 50 de 50 |
| Bugs abertos | 0 | 0 |

## O que mudou nesta rodada

1. **Reembolso em um clique.** Na Conta, cada compra paga há menos de 7 dias tem o botão "Pedir reembolso". Ao clicar:
   - o servidor confere se a compra é da pessoa, se está paga e se está no prazo;
   - chama a API de reembolso do Stripe com chave de idempotência (clique duplo não gera dois reembolsos);
   - revoga o acesso na hora.

   Testado contra um **Stripe simulado** local (`e2e/stripe-mock.mjs`), que o app só usa fora de produção. → fecha o 2º obrigatório.
2. **Modo focado** nas etapas, na acusação e na resolução, como no original:
   - sem barra lateral;
   - atalho "Dossiê" no cabeçalho;
   - botão principal fixo no rodapé;
   - coluna de leitura centralizada.

   Um item focado pelo teclado nunca fica escondido atrás do rodapé fixo; o teste confere isso item por item.
3. **Início com hierarquia.** "Casos" virou um card grande, com a capa e com o "continue de onde parou" dentro dele. Jogos e Bônus ficaram menores, embaixo.
4. **Checkout testado de ponta a ponta contra o Stripe simulado:** o preço e a moeda saem do banco, nunca do navegador.

## O que falta

1. **[obrigatório] Acesso pago com as chaves reais** (Supabase, Stripe, Resend em modo de teste). Todo o código está pronto e testado localmente. O roteiro está em `backend.md` e nos casos manuais de `test-plan.md`.

Fora da conta de propósito (`skip`): o conteúdo do original, os casos que imitam filmes reais, os resumos de livros protegidos e a marca do original.

## Layout, tela a tela

Prints de 1280×900 no mesmo estado. As imagens do diff ficam **fora do repositório** (são feitas a partir dos prints do original); aqui só entram os números.

| tela | agora | antes |
| --- | --- | --- |
| S00 Início | 16,2 | 11,4 |
| S01 Casos | 19,3 | = |
| S02 Jogos | 13,8 | = |
| S03 Bônus | 15,7 | = |
| S05 Intro do caso | 41,3 | = |
| S06.1 Etapa 1 | 31,2 | 36,0 |
| S06.2 Etapa 2 | 24,9 | 25,3 |
| S06.3 Etapa 3 | 22,3 | 18,9 |
| S06.4 Etapa 4 | 27,7 | 27,1 |
| S06.5 Etapa 5 | 21,2 | 22,4 |
| S06.X Dossiê | 31,9 | = |
| S06.E Cena | 29,9 | = |
| S06.S Suspeitos | 29,3 | = |
| S06.V Evidências | 32,5 | = |
| S06.D Documentos | 38,7 | = |
| S06.T Linha do tempo | 41,6 | = |
| S06.N Notas | 33,8 | = |
| S06.6 Aviso da acusação | 47,5 | 38,7 |
| S07 Ficha do suspeito | 40,0 | = |
| S08 Evidência | 19,9 | = |
| S09 Documento | 38,5 | = |
| S10 Acusação (pergunta 1) | 52,2 | 39,8 |
| S10 Acusação (pergunta 4) | 39,7 | 37,8 |
| S12 Jogo | 23,9 | = |

**Leitura honesta dos números:**
- **A acusação subiu bastante** (pergunta 1: 39,8 → 52,2; aviso: 38,7 → 47,5). Era a tela em que a diferença de estrutura (barra lateral e coluna fora do lugar) mais pesava.
- **Nas etapas, o efeito foi misto**, entre −5 e +3,5. Agora a estrutura bate: sem barra lateral, coluna central, botão fixo. O que separa as telas é o conteúdo: no original, o relatório é uma "folha de papel" com foto, e os suspeitos têm fotos reais.
- **Início, Casos, Jogos e Bônus continuam baixos** pela quantidade de conteúdo: 1 caso contra 22, e 4 jogos contra 16. Isso se resolve escrevendo casos, não com código.
- Não vale perseguir o visual do original além disso: ele é a identidade visual deles e muda no `/replica-brand`.

## Comportamento, fluxo a fluxo

| fluxo | original | clone | decisão |
| --- | --- | --- | --- |
| F01 etapas guiadas | modo focado, botão fixo no rodapé | **igual agora** | feito |
| F01 resolver caso | ~18 cliques até o envio (estimativa) | 19: um a mais na confirmação de envio | manter: o envio é definitivo |
| F01 acusação | o gabarito fica no navegador | correção só no servidor | manter (melhor) |
| F01 / F03 o que é lembrado | só no aparelho | na conta, com rascunho local como reserva | manter (melhor) |
| Início | card grande de Casos | **igual agora**, com "continue" dentro | feito |
| Reembolso | não observado | 1 clique, até 7 dias | feito |
| Acesso | abriu sem login visível | link mágico + compra | manter: o produto é pago |
| Livros | resumos de obras protegidas | não existe | manter fora (direitos autorais) |

## As 5 próximas coisas a fazer

1. **Testar o pagamento com as suas chaves de teste:** fecha o último obrigatório. Depois disso, o clone pode ir ao ar.
2. **Escrever mais casos originais.** É a diferença que o cliente mais sente: 1 caso contra 22. O formato e a validação já existem.
3. **`/replica-entrepreneur`:** ler o que os usuários do original reclamam e corrigir no clone, para ele ser **melhor** que o original e não só igual.
4. **`/replica-brand`:** nome e cores próprios. "Arquivo Noturno" é provisório, e as cores ainda são neutras.
5. **Confirmação de idade para jogos +18**, se você for ter esse tipo de conteúdo (está especificada, mas ainda não existe jogo +18).
