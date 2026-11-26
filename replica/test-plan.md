# Plano de testes: clone do "Club de Detectives" (nome provisório "Arquivo Noturno")

Build: `ef8898e`  Data: 26/11/2026  Ambiente: local, build de produção (`next build` + `next start`), Postgres 16 descartável, login de desenvolvimento, eventos do Stripe assinados localmente.

**Como rodar:**

```bash
./scripts/test-db.sh
```

```bash
npm run test:e2e
```

Resultado: **57 de 57 passando** (atualizado depois do build das lacunas), em rodadas seguidas, sem testes instáveis. O pagamento é testado contra um Stripe simulado local (`e2e/stripe-mock.mjs`). Relatório HTML em `e2e-report/`.

**Toda verificação automática também falha se:**
- houver erro de console ou erro de página (exceto 404 proposital e falta de rede no teste offline);
- alguma resposta for 5xx;
- a varredura axe (WCAG 2.2 A/AA) apontar violação em cada tela visitada.

Cada teste simula um visitante com IP próprio.

Legenda: **auto** = Playwright · **manual** = depende das suas contas (Supabase, Stripe, Resend).

## F01 Membro resolve um caso

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F01-H1 | feliz | casos → intro → 5 etapas → acusação certa → enviar | resolução 4 de 4; card "Resolvido · 4 de 4"; axe ok em S01, S05, S06.1–5, S10, S06.7 | auto | ✅ |
| F01-E1 | clique duplo | duplo clique em "Enviar acusação" | uma acusação só no banco | auto | ✅ |
| F01-E2 | recarregar / voltar | etapa 3 → recarregar → voltar | mantém a etapa; a intro oferece "Retomar na etapa 3" | auto | ✅ |
| F01-E3 | rota bloqueada | abrir `/etapa/4` sem ter chegado lá | **307** para a intro ou para a etapa liberada | auto | ✅ (era BUG-002) |
| F01-E4 | reenvio | abrir `/acusacao` depois de enviar | vai para a resolução | auto | ✅ |
| F01-E5 | reiniciar | errar → "Jogar de novo" → acertar | nova tentativa, 4 de 4 | auto | ✅ |
| F01-E6 | limite | marcar 6 provas | 6/6; a 7ª fica desativada; desmarcar reabre | auto | ✅ |
| F01-E7 | só teclado | acusação inteira com Tab, setas, Espaço e Enter | chega à resolução | auto | ✅ |
| F01-E8 | 2º usuário | B abre o caso que A já avançou | B começa do zero; não alcança a etapa 4 | auto | ✅ |
| F01-E9 | modo focado | etapa 3 e acusação | sem barra lateral; "Dossiê" no cabeçalho; botão visível sem rolar | auto | ✅ |
| F01-E10 | foco × rodapé fixo | Tab por todos os itens da etapa 4 | nenhum item focado fica atrás do rodapé | auto | ✅ |
| F01-N1 | resposta errada | tudo errado | 0 de 4; 4× "Errado" com explicação | auto | ✅ |
| F01-N2 | inexistente | `/casos/nao-existe` | 404 | auto | ✅ |

## F02 Investigação livre

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F02-H1 | feliz | abrir as 7 seções livres e 3 detalhes | título certo; axe ok em todas | auto | ✅ |
| F02-H2 | progresso | abrir 1 documento e 1 evidência | dossiê de 0/18 → 2/18 · 11%; item marcado "lido" | auto | ✅ |
| F02-E1 | marcadores | referência A; indício 3 | texto da referência aparece; o indício abre a evidência | auto | ✅ |
| F02-E2 | zoom | ampliar a foto → Esc | abre e fecha | auto | ✅ |
| F02-E3 | início | início → começar o caso → voltar ao início | Casos em destaque; "Continuar na etapa 2 de 7" leva à etapa 2; axe ok | auto | ✅ |
| F02-N1 | inexistente | `evidencias/nada`, `suspeitos/nada`, `documentos/nada`, `etapa/9`, `etapa/abc` | **404** | auto | ✅ (era BUG-002) |

## F03 Anotar a partir de uma pista

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F03-H1 | feliz | Anotar na ficha → digitar → recarregar | `[INT-01] álibi…` salvo, sem erro de hidratação | auto | ✅ (era BUG-003) |
| F03-E1 | emoji, acentos, texto longo | colar 50 mil caracteres com emoji | igual no banco; o limite impede passar de 50 mil | auto | ✅ |
| F03-E2 | apagar | Apagar notas → confirmar → recarregar | vazio, e continua vazio depois de recarregar | auto | ✅ (era BUG-005) |
| F03-E3 | duas abas | escrever na aba 1, depois na aba 2 | vale a última gravação | auto | ✅ |
| F03-E4 | 2º usuário | B abre as notas | vazias | auto | ✅ |
| F03-E5 | recarregar no meio | digitar e recarregar antes de 800 ms | o texto não se perde | auto | ✅ (era BUG-005) |
| F03-E6 | sem internet | offline → digitar → aviso → online → "tentar de novo" | salvo, e continua depois de recarregar | auto | ✅ |

## F04 Cruzar horários

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F04-H1 | feliz | filtro Otávio + 22:00–23:00 → DOC-03 | só 22:31 e 22:53; abre o documento | auto | ✅ |
| F04-E1 | vazio | filtro sem resultado → Limpar | estado vazio; a lista volta inteira | auto | ✅ |
| F04-E2 | fuso horário | navegador em Tóquio | 22:31 e "sábado, 14 de setembro", sem conversão | auto | ✅ |

## F05 Jogar um jogo

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F05-H1 | feliz | filtros → +18 → cartas | lista filtrada; estado vazio; carta 1 → 2; axe ok | auto | ✅ |
| F05-H2 | salvar | quiz e checklist → recarregar | respostas e marcações voltam | auto | ✅ |
| F05-E1 | 2º usuário | B abre o quiz | vazio | auto | ✅ |

## F06 Trocar idioma

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F06-H1 | feliz | intro em PT → ES | interface em ES, aviso de caso sem tradução, `lang="es"`, axe ok | auto | ✅ |
| F06-E1 | lembrar | escolher ES → abrir `/jogos` | vai para `/es/jogos` | auto | ✅ |
| F06-N1 | inexistente | `/fr/casos` | 404 | auto | ✅ |

## F07 Entrar e sair (novo, do backend)

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F07-H1 | feliz | página protegida → entrar | volta para onde ia; axe ok | auto | ✅ |
| F07-H2 | sair | Conta → Sair → abrir casos | pede login de novo | auto | ✅ |
| F07-E1 | rede compartilhada | 12 pessoas, mesmo IP | todas entram | auto | ✅ (era BUG-001) |
| F07-N1 | entrada inválida | vazio; e-mail sem arroba | "Confira o e-mail digitado." | auto | ✅ |
| F07-N2 | redirecionamento aberto | `?next=//exemplo.com/roubo` | fica no site | auto | ✅ |
| F07-N3 | excesso de tentativas | 4ª tentativa com o mesmo e-mail em 10 min | "Muitas tentativas" | auto | ✅ |
| F07-N4 | sessão adulterada | trocar o conteúdo do cookie | tratado como deslogado | auto | ✅ |
| F07-M1 | link mágico real | pedir o link → abrir no celular (outro aparelho) | entra e volta para onde ia | **manual** | ⏳ precisa do Supabase |
| F07-M2 | link expirado | abrir um link com mais de 1 h ou já usado | "Esse link expirou…" | **manual** | ⏳ |
| F07-M3 | sair de todos | entrar em 2 aparelhos → "Sair de todos" | o outro aparelho também sai | **manual** | ⏳ (no modo dev, equivale a "Sair") |

## F08 Comprar acesso (novo)

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F08-H1 | feliz | sem compra → comprar → webhook pago → caso → reembolso | acesso liberado, depois revogado | auto | ✅ |
| F08-H2 | compra antes da conta | webhook → 1º login | acesso ativo; compra "Pago" na conta; axe ok | auto | ✅ |
| F08-E1 | Pix | pendente → confirmado | só libera depois de confirmar | auto | ✅ |
| F08-E2 | evento repetido | mesmo `event.id` duas vezes | "duplicate"; 1 compra | auto | ✅ |
| F08-N1 | assinatura falsa | POST sem assinatura válida | 400 | auto | ✅ |
| F08-H3 | checkout | Comprar com segurança | vai ao Checkout (simulado), com preço 4790 BRL e produto vindos do banco | auto | ✅ |
| F08-N3 | cancelado | voltar do Stripe sem pagar | "Pagamento cancelado. Nada foi cobrado." | auto | ✅ |
| F08-M1 | Checkout real | Comprar → cartão `4242 4242 4242 4242` | volta em /obrigado; e-mail chega; acesso liberado | **manual** | ⏳ precisa do Stripe (teste) |
| F08-M2 | cartão recusado | cartão `4000 0000 0000 0002` | o Stripe recusa; nenhuma compra gravada | **manual** | ⏳ |
| F08-M3 | Pix real | pagar com Pix no modo de teste | "Aguardando o Pix" → liberado | **manual** | ⏳ (se a conta aceitar Pix) |
| F08-M4 | e-mail de acesso | olhar a caixa de entrada e o spam | chega do seu domínio, com SPF/DKIM | **manual** | ⏳ precisa do Resend |

## F09 Conta (novo)

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| F09-H1 | excluir | e-mail errado → e-mail certo em MAIÚSCULAS | erro; depois conta e notas apagadas | auto | ✅ |
| F09-H2 | limpeza agendada | sem, com errado e com o segredo certo | 401, 401, 200 | auto | ✅ |
| F09-H3 | reembolso | comprar → Conta → Pedir reembolso → confirmar | "Reembolso pedido"; 1 chamada à API com chave `refund-…`; acesso revogado; o webhook depois não duplica | auto | ✅ |
| F09-E1 | clique duplo | duplo clique em Pedir reembolso | todas as chamadas com a mesma chave de idempotência | auto | ✅ |
| F09-N1 | fora do prazo | compra de 8 dias atrás | sem botão de reembolso | auto | ✅ |
| F09-N2 | Stripe recusa | reembolso recusado pela API | aviso de erro; o acesso continua | auto | ✅ |
| F09-M1 | excluir (Supabase) | excluir a conta no Supabase real | o usuário some de Authentication → Users | **manual** | ⏳ |

## Celular (Pixel 7)

| caso | tipo | passos | esperado | auto | resultado |
| --- | --- | --- | --- | --- | --- |
| M-H1 | largura | 10 telas principais | sem rolagem horizontal; axe ok | auto | ✅ (era BUG-004) |
| M-H2 | navegação | barra inferior → Jogos | abre jogos | auto | ✅ |

## Não coberto (e por quê)

- **Rede lenta:** nada depende de tempo de resposta além do salvamento das notas, que já é coberto pelo teste offline e pelo de recarregar no meio.
- **Horário de verão:** os horários da história não passam por conversão (F04-E2). Datas reais, como as da compra, usam o fuso do navegador.
- **Leitor de tela real (NVDA, VoiceOver):** só o axe e os rótulos foram verificados. Fica na lista "a conferir" em `bugs.md`.
