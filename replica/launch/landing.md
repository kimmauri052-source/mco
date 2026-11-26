# Página de venda

**Construída em `src/app/[locale]/page.tsx`**, na raiz do site: `/` leva a `/pt-BR` ou `/es`, conforme o idioma salvo. O preço vem do banco a cada visita. Textos em `src/lib/i18n.ts` (`landing.*`), em PT e ES.

**Regra desta página: só afirmar o que o produto faz hoje.** Testes automáticos garantem duas coisas:
- **L-N1:** sem prova social inventada (estrelas, "milhares de usuários") e sem prometer o "primeiro caso grátis" antes de ele existir.
- **L-E1:** a versão em espanhol não promete casos em espanhol.

| seção | conteúdo | por quê |
| --- | --- | --- |
| 1. Destaque | **"Casos para resolver de verdade. Sem anúncio, sem moeda, sem pegadinha."** Logo abaixo: "Você lê o dossiê, cruza depoimentos com registros e acusa o culpado. Um pagamento libera tudo." Botões "Liberar todos os casos" e "Já comprei · Entrar". **Print real** da etapa 2 de um caso. | junta os posicionamentos B (dedução) e A (pagamento único), sem a parte do caso grátis, que ainda não existe |
| 2. O problema | anúncio a cada rodada, energia, moeda para comprar pista; jogos que só avisam que são pagos no meio do caso | os 2 temas mais fortes de `fixes.md` (109 e 18 itens), **em paráfrase**; nenhuma avaliação citada |
| 3. Como funciona | quebrar o lacre → investigar → acusar | o fluxo principal (F01) |
| 4. O que muda aqui | um pagamento sem assinatura · reembolso em um clique · dedução, não minijogo · progresso na conta · português de verdade · funciona no celular | primeiro as correções da pesquisa, depois a paridade |
| 5. Preço | valor do banco, "Pagamento único. Cartão ou Pix." e os 3 itens incluídos | ver `pricing.md` |
| 6. Perguntas | pagar de novo por caso novo? assinatura? e se eu não gostar? quantos casos tem hoje (**mostra o número real**)? funciona no celular? | as objeções que apareceram na pesquisa (cobrança, surpresa, conteúdo) |
| 7. Chamada final | "Tem caso esperando por você." + os dois botões | — |

**Seção de prova social: não existe, de propósito.** Ela só entra com depoimentos de pessoas reais que testaram o Lacre e autorizaram o uso. Nenhuma avaliação da pesquisa vira depoimento.

**Verificado em 26/11/2026:**
- **Acessibilidade (axe):** sem problemas na página.
- **Celular:** sem rolagem horizontal a 412 px.
- **Contraste:** os tokens são os mesmos do app, com 28 pares AA e 0 falhas.
- **Testes:** 61 de 61 na suíte.

**Promessas removidas na revisão:**
- **Espanhol:** a versão em espanhol dizia "escrito em espanhol e português", mas o caso só existe em português.
- **Frequência de casos:** "novos casos todo mês", no preço e na lista de casos. Ninguém definiu essa frequência.

**O que entra quando existir:**
- "O primeiro caso é por nossa conta", no destaque e na imagem de compartilhamento: quando houver caso grátis e pelo menos 3 casos.
- "Dicas quando você travar": quando as dicas existirem (`fixes.md` #3).
