# Build log

Projeto: `/home/user/clube` (Next.js 16, React 19, Tailwind 4, TypeScript). Camada de dados **provisória** (arquivo `.data/store.json` + cookie anônimo), com as mesmas assinaturas que o Supabase vai usar (`src/lib/data/types.ts`).

Verificações feitas em 26/11/2026, em build de produção (`next build` + `next start`):
- Fluxo completo no navegador (Playwright), de ponta a ponta: começar → 5 etapas → acusação → resolução (4 de 4). Sem erros de console, fora o 404 proposital.
- Todas as telas principais em 390 px: sem rolagem horizontal, sem erros.
- Acusação feita só com teclado: anel de foco visível, envio e resolução funcionam.
- Gabarito fora do navegador: nenhum arquivo em `.next/static` contém o `solution.json`.
- `npm run content:check`: caso e 4 jogos válidos (schema + referências cruzadas + imagens).

| ID | data | estado | o que falta | mais difícil que o esperado |
| --- | --- | --- | --- | --- |
| S00 Início | 26/11 | feito | — | — |
| S01 Casos | 26/11 | feito | casos "filme" só aparecem quando houver conteúdo | — |
| S02 Jogos | 26/11 | feito | nenhum jogo +18 escrito (filtro mostra estado vazio); falta a confirmação de idade especificada em components.md | — |
| S03 Bônus | 26/11 | feito | — | — |
| S05 Intro do caso | 26/11 | feito | — | — |
| S06.1–5 Etapas | 26/11 | feito | — | ~~O Next 16 responde 200 e redireciona por meta refresh~~ **Errado:** a causa era o `loading.tsx` do caso; corrigido em BUG-002 (agora 307/404). |
| S06.X Dossiê | 26/11 | feito | — | — |
| S06.E/S/V/D Seções livres | 26/11 | feito | — | — |
| S06.T Linha do tempo | 26/11 | feito | — | horários exibidos sempre no "fuso da história" (sem conversão), como pede a arquitetura |
| S06.N Notas + gaveta | 26/11 | feito | — | um `document` no texto "Salvo às…" quebrava a renderização no servidor (500); corrigido |
| S07 Ficha do suspeito | 26/11 | feito | — | — |
| S08 Evidência | 26/11 | feito | — | visualizador de zoom próprio (botões, roda do mouse, arrastar, Esc) |
| S09 Documento | 26/11 | feito | — | renderizador de markdown mínimo próprio, com HTML escapado |
| S10 Acusação | 26/11 | feito | — | — |
| S06.7 Resolução | 26/11 | feito | — | não existe no recon (o original bloqueia); tela desenhada do zero |
| S12 Jogo | 26/11 | feito | — | três modos: cartas, quiz e checklist |
| /design | 26/11 | feito | — | — |
| Acesso pago / login | — | **não feito** | todo o fluxo de compra e login | é o /replica-backend |

## Desvios do plano

- **Conteúdo por idioma:** um arquivo `<idioma>.json` por caso com tudo dentro, em vez de `case.json` + textos separados. É mais simples de escrever, e o `content:check` garante a consistência.
- **Ficha do suspeito, evidência e documento** são rotas próprias, não modais (como no original): dá para voltar e compartilhar o link.
- **Reiniciar caso** mantém as notas.
- **Nome do app** "Arquivo Noturno" é provisório e está marcado assim na interface.

## Limpeza de texto

Na revisão final, vários textos estavam perto demais do original: instruções das etapas, títulos de seção, ajuda da acusação e regras do quiz. Foram reescritos em PT e ES. O jogo "Quiz do Casal" virou "Adivinha Comigo" e "Perguntas para Dois" virou "Conversa de Madrugada".

## Conteúdo

- 1 caso original completo: "A Chave do Sótão" (3 suspeitos, 6 evidências, 11 documentos, 20 fatos na linha do tempo, gabarito no servidor). Ilustrações SVG próprias.
- 4 jogos originais (3 jogos + 1 bônus).
- O caso existe só em português. Em espanhol, a interface aparece traduzida, com um aviso de que o caso ainda não foi traduzido.

## Lacunas do /replica-diff (26/11/2026, branch `replica/build-gaps`)

| item | estado | testes | observação |
| --- | --- | --- | --- |
| Modo focado (etapas, acusação, resolução) | feito | F01-E9, F01-E10 | grupo de rotas `(guiado)` sem barra lateral; coluna central; rodapé fixo com `scroll-padding` para o foco nunca ficar atrás dele. Meu primeiro teste de foco passava até sem a correção; foi reescrito para percorrer todos os itens com Tab, e só então falhou sem a correção. |
| Início com hierarquia | feito | F02-E3 | Casos em destaque, com "continue" dentro do card |
| Reembolso em 1 clique (7 dias) | feito | F09-H3, F09-E1, F09-N1, F09-N2 | a mensagem de sucesso sumia porque a linha deixava de ser reembolsável depois da atualização; agora fica na linha da compra |
| Checkout testado | feito | F08-H3 | contra o Stripe simulado (`e2e/stripe-mock.mjs`, só fora de produção) |

O modo focado com a coluna à esquerda **piorou** o layout da acusação (39,8 → 28,2). Centralizar a coluna, como no original, levou a 52,2.

## Catálogo: casos #003 a #015

- 13 casos novos, um commit por caso, com o mesmo nível dos dois primeiros: 3 suspeitos com álibi conferível, uma armadilha de horário, provas certas e erradas e uma resolução que explica cada pergunta.
- Ilustrações geradas por `scripts/case_art.py` (novo objeto: `oxygen`). Marcadores conferidos na prévia de cada cena.
- O catálogo tem 15 casos, igual ao original sem os 7 "filmes", que ficaram de fora por risco de direitos autorais. "Em breve" agora mostra do #016 ao #019.
- Verificação: content-check ok, varredura da marca limpa, `e2e/all-cases.spec.ts` resolve os 15 casos com 4 de 4, e a suíte completa passou 80/80.
