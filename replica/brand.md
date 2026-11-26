# Marca: **Lacre**

Data: 26/11/2026 · Base: posicionamento A de `replica/fixes.md` ("um caso inteiro de graça, depois um pagamento só").

## 1. Nome

**Escolhido: Lacre**, pelo dono do produto, entre 5 finalistas.
- Curto, e a mesma palavra com o mesmo sentido em português e espanhol.
- Liga com o momento de abrir o dossiê: o botão de começar o caso agora é **"Quebrar o lacre"**.

**Por que o nome provisório "Arquivo Noturno" saiu:** "Noturno" tem o mesmo sentido de "Night", e há um concorrente brasileiro chamado **Detective Night**, que vende um "Clube de Detetives". Semelhança de significado também conta no teste de marca.

**Os 20 candidatos:**
- **Descritivos:** Caso Aberto, Sala de Provas, Dossiê Um, Autos, Pista Certa
- **Compostos:** Casoteca, Provalab, Arquivo 7, Mesa de Provas
- **Inventados:** Indícia, Lacrum, Deduza, Inquira
- **Metáforas:** Lacre, Fio da Meada, Contraprova, Lanterna, Ponto Cego
- **Verbos:** Desvende, Apure

**Cortes:**
- Tudo com "detetive", "clube", "caso criminal", "case" ou "trace": parecido demais com o original ou com concorrentes.
- **Lupa, Ponto Cego e Caso Aberto:** genéricos ou já muito usados.
- **Apure:** em espanhol soa como "apresse-se".
- **Indícia:** já existe "Indicia: Sudoku de Detetive", um jogo na App Store.
- **Deduza:** soa como "Deduce", um jogo de dedução na App Store.

### Verificações

Feitas em **26/11/2026**. São triagem, **não parecer jurídico**: antes de gastar dinheiro com o nome, um advogado de marcas deve fazer a busca formal.

| verificação | Lacre | Contraprova | Fio da Meada | Casoteca | Sala de Provas |
| --- | --- | --- | --- | --- | --- |
| App Store Brasil e EUA (busca oficial da Apple) | apps homônimos só em outras categorias: "Lacre Certo" e "Lacre: Secure Vault" (utilitários/produtividade). Nenhum jogo. | nada no Brasil; 1 app sem relação nos EUA | nada na categoria | nada | nada exato |
| Web: "nome + jogo/mistério" | nada na categoria | nada | nada | nada | nada exato |
| **INPI (Brasil)**, classes 9, 28 e 41 | **a rodar** | a rodar | a rodar | a rodar | a rodar |
| USPTO (EUA), classes 9 e 41 | **a rodar** | a rodar | a rodar | a rodar | a rodar |
| EUIPO / TMview (Europa) | **a rodar** | a rodar | a rodar | a rodar | a rodar |
| WIPO Global Brand Database | **a rodar** | a rodar | a rodar | a rodar | a rodar |
| Domínio (.com.br em registro.br, .com, .app) | **a rodar** | a rodar | a rodar | a rodar | a rodar |
| Google Play | **a rodar** | a rodar | a rodar | a rodar | a rodar |
| Perfis: Instagram, TikTok, X | **a rodar** | a rodar | a rodar | a rodar | a rodar |

Tudo o que está "a rodar" não tinha como ser feito daqui: os sites bloqueiam acesso deste servidor ou exigem uma pessoa na frente. **Nada aqui diz "disponível".**

**Risco a pesar:** "lacre" é uma palavra comum em português. Como marca de **jogo**, é arbitrária, o que costuma ajudar no registro. Mesmo assim, procure no INPI sobretudo as classes 9 (software) e 41 (entretenimento).

## 2. Paleta

A troca é de família inteira, não de tom:

| papel | original (medido) | Lacre |
| --- | --- | --- |
| fundo | preto neutro `#0d0e10` | **azul-tinta** `#0a0e1a` |
| botão principal (`accent`) | **vermelho** `#d9483e` | **ciano** `#3cc8dc`, texto `#04222a` |
| progresso e rótulos (`highlight`) | **dourado** `#c9a45c` | **lilás** `#b3a8ff`, texto `#17104a` |
| foco do teclado | — | âmbar claro `#ffd98a` |
| marcador de prova na cena | amarelo | amarelo `#ffd45c` (convenção dos marcadores de perícia, não marca de ninguém) |

- `python3 contrast.py replica/design/tokens.json`: **28 pares, 0 falhas AA**.
- As cores do original estão em `brand.json`, e a varredura confere que nenhuma sobrou.
- Os nomes dos papéis não mudaram, só os valores. O CSS foi gerado de novo com `build_tokens.py`, e a axe passou em todas as telas da suíte com a paleta nova.

## 3. Logo: rascunho e briefing

**O que já existe:** um rascunho funcional, gerado em código, para o app não ficar sem ícone.
- `public/brand/lacre-mark.svg`
- `src/app/icon.svg` (ícone da aba)
- `src/app/apple-icon.png`
- `public/brand/lacre-icon-1024.png` (sem transparência, para iOS)
- `src/app/opengraph-image.png` (1200×630)

**O rascunho não é o logo final.** Briefing para quem for desenhá-lo:
- **Ideia em uma linha:** um selo de lacre partido. O caso foi aberto e a verdade está lá dentro.
- **Tipo:** símbolo + logotipo. O símbolo sozinho vira ícone de app e favicon.
- **Precisa funcionar a 16 px** (favicon; o rascunho foi conferido nesse tamanho e fica legível como disco ciano com "L") e a **1024 px** (ícone de app).
- **Entregas:**
  - SVG do símbolo e do logotipo;
  - ícone de app 1024×1024 **sem transparência**;
  - favicons (16, 32, 180);
  - imagem social 1200×630.
- **Não pode lembrar o original:** o ícone dele é um quadradinho vermelho com uma cruz branca. Então nada de quadrado, cruz ou par vermelho com branco. Coloque o ícone dele ao lado dos rascunhos e compare.
- **Arte sem IA não declarada.** As avaliações da categoria punem isso (ver `fixes.md`, item 6).

## 4. Voz

**Três palavras:**
- **Direta, não seca:** frases curtas, sem rodeio, mas com calor.
- **Intrigante, não sensacionalista:** desperta curiosidade, sem sangue e sem "assassino brutal".
- **Justa, não condescendente:** regras e preço à vista, nenhuma pegadinha, e nunca tratar a pessoa como boba.

| faça | não faça |
| --- | --- |
| "Todos os casos, um pagamento só." | "Desbloqueie AGORA o pacote premium!!!" |
| "Nenhuma resposta depende de chute." | "Só os mais inteligentes conseguem!" |
| "Essa página não abriu. O erro é nosso, não seu." | "Ops! Algo deu errado :(" |
| "Pronto para acusar? Depois de enviar, o caso se fecha." | "Tem CERTEZA ABSOLUTA? Você vai se arrepender?" |
| "Uma pianista ao pé da escada." | "Um crime brutal e sangrento chocou a cidade." |

### As 10 frases mais vistas, reescritas

| onde | antes | agora (PT · ES) |
| --- | --- | --- |
| início, título | O arquivo está aberto, detetive. | **Tem caso esperando por você.** · Hay un caso esperándote. |
| início, subtítulo | Escolha um caso, um jogo ou um bônus. | **Escolha por onde começar: um caso, um jogo para dois ou um bônus.** |
| casos, subtítulo | Cada caso é um quebra-cabeça fechado… | **Tudo o que você precisa está no dossiê. Nenhuma resposta depende de chute.** |
| botão principal da intro | Começar investigação | **Quebrar o lacre** · Romper el lacre |
| compra, título | Abra todos os arquivos | **Todos os casos, um pagamento só** |
| compra, subtítulo | Um pagamento, acesso para sempre… | **Sem assinatura, sem anúncios, sem moedas. Você paga uma vez e tem tudo, inclusive os casos que ainda vão sair.** |
| compra, botão | Comprar com segurança | **Liberar todos os casos** · Desbloquear todos los casos |
| estado vazio da linha do tempo | Nenhum fato com esses filtros. | **Nada nessa combinação. Tente outra pessoa ou outro horário.** |
| confirmação da acusação | Enviar a acusação? Não dá para mudar depois. | **Pronto para acusar? Depois de enviar, o caso se fecha e a verdade aparece.** |
| erro | Algo deu errado ao carregar esta página. | **Essa página não abriu. O erro é nosso, não seu.** |

Também mudaram:
- **Confirmação de pagamento:** "Pagamento confirmado. Todos os casos estão liberados."
- **Jogos, estado vazio:** "Ainda não há jogos nessa categoria."
- **Plural:** "1 caso para resolver" no lugar de "1 caso(s)".

**Uma frase segurada de propósito:** a imagem de compartilhamento **não** diz "o primeiro caso é por nossa conta", porque o caso grátis ainda não existe no app (`fixes.md`, item 1). Ela entra quando a função for construída.

## 5. Varredura

```bash
python3 sweep.py . --config replica/brand.json
```

- **1ª rodada: 2 achados.**
  - O nome provisório estava no exemplo do `.env.example`.
  - O dourado exato do original (`#c9a45c`) estava na etiqueta do saquinho de chá de uma ilustração.

  Os dois foram trocados.
- **Rodada final: "Clean. Nothing of the original's name, domain or colours found."**

**Conferido a olho:**
- títulos das páginas ("Casos · Lacre", "Caso #001 · A Chave do Sótão · Lacre");
- favicon (`icon.svg`), ícone da Apple e imagem de compartilhamento, presentes no HTML;
- e-mail de acesso, com as cores e o nome novos;
- cabeçalhos com o símbolo e o nome.

**Testes:** 57 de 57 passando depois da troca (inclui axe em todas as telas).
