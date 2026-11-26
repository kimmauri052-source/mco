# Bugs

Resumo: **5 bugs reproduzidos, todos corrigidos**, cada um com teste automático que falhava antes e passa depois. Nenhum S1 aberto.

| ID | severidade | título | status |
| --- | --- | --- | --- |
| BUG-001 | S2 | Limite de login por IP bloqueava quem divide rede | corrigido em `825bd3e` |
| BUG-002 | S3 | Páginas inexistentes do caso respondiam 200; bloqueios viravam meta refresh | corrigido em `3d8eab2` |
| BUG-003 | S3 | Erro de hidratação na hora "Salvo às" das notas | corrigido em `ef8898e` |
| BUG-004 | S3 | Tabela dos documentos com rolagem lateral inalcançável pelo teclado | corrigido em `2b42ef1` |
| BUG-005 | S2 | Notas perdidas ao recarregar ou fechar logo depois de digitar | corrigido em `ef8898e` |

---

### BUG-001: Limite de login por IP bloqueava quem divide rede

- Severidade: S2
- Fluxo / caso: F07 / F07-E1
- Tela: S20 Entrar
- Build: `39c3926`  Navegador: Chromium 1.63 (Playwright), 1280 px

Passos
1. Onze pessoas diferentes atrás do mesmo IP (escritório, Wi-Fi público, operadora de celular com CGNAT) pedem link de acesso em menos de 10 minutos.

Esperado: todas recebem o link.
Atual: a partir da 11ª, aparece "Muitas tentativas. Espere alguns minutos.", mesmo com e-mails diferentes.
Evidência: 1ª rodada da suíte, com 34 falhas em cadeia depois do 10º login. O teste `F07-E1 rede compartilhada: 12 pessoas no mesmo IP conseguem entrar` falhava antes da correção.
Causa: o limite de 10 por IP a cada 10 min era apertado demais. O limite por e-mail (3 a cada 10 min) já protege cada caixa de entrada.
Correção: 30 por IP a cada 10 min, ajustável em `LOGIN_IP_LIMIT`.
Status: corrigido em `825bd3e`

### BUG-002: Páginas inexistentes do caso respondiam 200; bloqueios viravam meta refresh

- Severidade: S3
- Fluxo / caso: F02 / F02-N1; F01 / F01-E3
- Tela: S06.x, S07, S08, S09
- Build: `39c3926`

Passos
1. Logado, com acesso, abrir `/pt-BR/casos/a-chave-do-sotao/evidencias/nada`.
2. Abrir `/pt-BR/casos/a-chave-do-sotao/etapa/4` sem ter chegado à etapa 4.

Esperado: 404 no passo 1 e redirecionamento HTTP 307 no passo 2.
Atual: 200 nos dois. A página mostrava "Não encontramos" e o redirecionamento acontecia por `<meta refresh>` + JavaScript.
Evidência: `curl` com sessão: `evidencias/nada -> 200`; sem o `loading.tsx`: `404` e `307`. Teste `F02-N1` falhava.
Causa: o `loading.tsx` do caso fazia o servidor começar a enviar a página antes de `notFound()` ou `redirect()`.
Correção: `loading.tsx` do caso removido. As páginas do caso carregam rápido, e o esqueleto não compensava.
**Correção do registro:** a nota em `build-log.md` dizendo que o Next 16 sempre responde 200 nesses casos estava errada. Aquele teste rodou contra um servidor antigo que não tinha sido derrubado.
Status: corrigido em `3d8eab2`

### BUG-003: Erro de hidratação na hora "Salvo às" das notas

- Severidade: S3
- Fluxo / caso: F03 / F03-H1, F03-E3
- Tela: S06.N, gaveta de notas
- Build: `39c3926`

Passos
1. Escrever uma nota e esperar "Salvo às…".
2. Recarregar a página, com o navegador num fuso diferente do servidor (ex.: servidor em UTC, navegador em São Paulo).

Esperado: a página carrega sem erros.
Atual: `pageerror: Minified React error #418` (o texto do servidor diverge do texto do navegador). O React refaz a árvore no navegador.
Evidência: 2ª rodada, testes F03-H1, F03-E2 e F03-E3.
Causa: a hora era formatada no servidor, no fuso UTC, e de novo no navegador, no fuso local.
Correção: a hora só é formatada no navegador, depois de montar o componente.
Status: corrigido em `ef8898e`

### BUG-004: Tabela dos documentos com rolagem lateral inalcançável pelo teclado

- Severidade: S3 (acessibilidade, WCAG 2.1.1)
- Fluxo / caso: Celular / M-H1
- Tela: S09 Documento (ex.: Registro da central de alarme), 412 px
- Build: `39c3926`

Passos
1. No celular, abrir `documentos/alarme`.
2. Navegar só pelo teclado até a tabela.

Esperado: dá para focar a tabela e rolar com as setas.
Atual: a área rola com o dedo, mas não recebe foco. Apontado pelo axe: `scrollable-region-focusable (serious)`.
Correção: o contêiner da tabela ganhou `tabindex="0"`, `role="region"` e um rótulo com os nomes das colunas.
Status: corrigido em `2b42ef1`

### BUG-005: Notas perdidas ao recarregar ou fechar logo depois de digitar

- Severidade: S2 (perda de dados do usuário, limitada ao último trecho digitado)
- Fluxo / caso: F03 / F03-E5, F03-E2
- Tela: S06.N, gaveta de notas
- Build: `39c3926`

Passos
1. Abrir as notas e digitar "última pista antes de fechar".
2. Recarregar (ou fechar a aba) em menos de 0,8 s.

Esperado: o texto continua lá.
Atual: o texto some. O mesmo acontecia ao apagar as notas e recarregar logo depois: o texto apagado voltava.
Evidência: teste `F03-E5` falhando; banco sem o texto. Com o primeiro remédio (só `sendBeacon`), o texto chegava ao banco depois de a página recarregada já ter lido a versão antiga.
Causa: o salvamento espera 0,8 s, e o navegador cancela a requisição quando a página descarrega.
Correção:
- rascunho no `localStorage`, separado por usuário e por caso, que vence o servidor quando é mais novo;
- `navigator.sendBeacon` para `/api/notes` ao sair da página (a rota confere sessão, acesso, origem e tamanho);
- "Apagar notas" salva na hora.

Também coberto por `F03-E6` (sem internet).
Status: corrigido em `ef8898e`

---

## Falhas que eram do teste, não do app

- F07-N1 e outros: o seletor `getByRole("alert")` também achava o anúncio de rota do Next (`#__next-route-announcer__`).
- F03-E1: o texto de teste tinha 43.200 caracteres, não 50 mil. O corte com `slice` partia um emoji ao meio, e JavaScript e Postgres contam emoji de formas diferentes.
- F04-H1: o teste clicou no segundo filtro antes de a navegação do primeiro terminar.
- F04-E1: nenhuma combinação dos filtros reais deste caso fica vazia. O estado vazio é testado com uma pessoa inexistente na URL.

## A conferir (não reproduzido)

- **Leitor de tela real:** o axe passa em todas as telas, mas ninguém ouviu o fluxo no NVDA ou no VoiceOver. Pontos de atenção: o anúncio do contador "x/6 selecionadas" e o "Salvo às".
- **Colar mais de 50 mil caracteres** com emoji exatamente no limite: o navegador corta pelo `maxLength` e pode partir um emoji. Não reproduzido pela interface.
- **"Sair de todos os aparelhos"** só pode ser testado com o Supabase real (F07-M3).
- **Checkout, Pix, cartão recusado e e-mails:** dependem das suas chaves de teste (F08-M1 a M4).
