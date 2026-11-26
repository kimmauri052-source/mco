# Recon: "Club de Detectives" (área de membros)

- **Origem:** https://rblprojetos.online/appes/app/#/casos (versão em espanhol)
- **Plataforma:** web (SPA com rotas `#/`), desktop e mobile
- **Data do recon:** 25/11/2026
- **Idioma do clone:** **português (PT-BR) como idioma principal**, com i18n para adicionar ES/EN depois. O original já tem um seletor ES / PT-BR dentro de cada caso.
- **Recorte (proposta):** o **loop principal** = biblioteca de casos → investigação guiada em 7 etapas → acusação → resolução. Os jogos para casais e grupos ficam como segunda fase.
- **Para quem:** produto digital vendido como acesso vitalício a uma "área de membros" (infoproduto). O público pagante é quem gosta de mistério e true crime.

> Tudo aqui descreve **funcionalidade e fluxo**. Textos, histórias, nomes de personagens, fotos e marca do original **não** entram no clone: todo caso precisa ser escrito do zero.

## Fontes

| fonte | URL | o que deu |
| --- | --- | --- |
| Lista de casos | https://rblprojetos.online/appes/app/#/casos | catálogo, cards, dificuldade, duração |
| Início | https://rblprojetos.online/appes/app/#/inicio | hub com 4 seções e contagens |
| Jogos | https://rblprojetos.online/appes/app/#/juegos | 16 jogos, filtros |
| Jogo (exemplo) | https://rblprojetos.online/appes/app/#/juegos/quiz-de-pareja | estrutura da página de jogo |
| Bônus | https://rblprojetos.online/appes/app/#/bonos | 5 bônus |
| Livros | https://rblprojetos.online/appes/app/#/libros | 10 resumos |
| Caso #002 (exemplo completo) | https://rblprojetos.online/appes/caso-002/ | intro, 7 etapas, dossiê, acusação |

Foram lidas só páginas abertas, no ritmo de uma pessoa. Depois de umas 30 visualizações, o site passou a exibir uma tela de verificação anti-bot, e parei aí. **Não foi visto:** a tela de resolução, que só aparece depois de enviar a acusação. Também ficaram de fora a versão mobile, o login/checkout (se houver) e o conteúdo interno dos jogos. Para completar esses pontos, abra-os na sua conta e mande prints em `replica/screens/`.

## Telas

| ID | tela | rota | propósito | componentes | estados vistos |
| --- | --- | --- | --- | --- | --- |
| S00 | Início | `app/#/inicio` | hub de boas-vindas | sidebar, 4 cards de seção com contagem | preenchido |
| S01 | Casos | `app/#/casos` | catálogo de casos | grid de CaseCard (capa, nº, título, sinopse, dificuldade, duração, "Começar"), 3 seções: Casos, Casos inspirados em filmes, Próximos casos (placeholders + "ver os 35 próximos") | preenchido |
| S02 | Jogos | `app/#/juegos` | catálogo de jogos | chips de filtro (Todos / Em casal / Em grupo / +18), GameCard (título, subtítulo, tag, contagem, selo +18) | preenchido |
| S03 | Bônus | `app/#/bonos` | 5 bônus | igual ao GameCard, com "BÔNUS 0X" | preenchido |
| S04 | Livros | `app/#/libros` | resumos de livros | BookCard (capa gerada, categoria, título, autor/ano) | preenchido |
| S05 | Intro do caso | `caso-XXX/` | apresentação da missão | carimbo "CONFIDENCIAL", "O que aconteceu", "Sua missão", "Como funciona" (3 passos), dificuldade, duração, CTA "Começar investigação", seletor ES/PT-BR | preenchido |
| S06.1 | Etapa 1: Briefing | `caso-XXX/#/paso/1` | relatório inicial | caixa "O que fazer aqui", cabeçalho de documento oficial (data, hora, local, unidade), ficha da vítima | preenchido |
| S06.2 | Etapa 2: Suspeitos | `#/paso/2` | abrir fichas | contador "0 de 3 fichas abertas", SuspectCard | vazio (0 abertas) |
| S06.3 | Etapa 3: Cena | `#/paso/3` | examinar evidências | foto com marcadores clicáveis (amarelos numerados = indícios, brancos com letra = referências), lista de evidências, fotos e gravações, contador "0 de 4" | vazio |
| S06.4 | Etapa 4: Documentos | `#/paso/4` | ler documentos | grupos (Relatórios oficiais / Depoimentos / Registros) com contador por grupo, contador geral "0 de 9" | vazio |
| S06.5 | Etapa 5: Revisão | `#/paso/5` | organizar o raciocínio | "Perguntas para pensar", botão "Abrir minhas notas", linha do tempo embutida | preenchido |
| S06.6 | Etapa 6: Acusação | `#/acusacion` | ver S10 | | |
| S06.7 | Etapa 7: Resolução | ? | revelação | não visto (fica bloqueado até a acusação) | bloqueado |
| S06.X | Dossiê livre | `#/expediente` | painel com todo o material | barra "Material revisado 0/16 · 0%", "Continuar na etapa N de 7", atalhos para seções com progresso, "Apresentar acusação formal", "Reiniciar caso" | 0% |
| S06.E | Cena (livre) | `#/escena` | igual à etapa 3, mais fotos extras do local | | |
| S06.S | Suspeitos (livre) | `#/sospechosos` | lista de suspeitos | | |
| S06.V | Evidências (livre) | `#/evidencias` | lista de evidências | | |
| S06.D | Documentos (livre) | `#/documentos` | lista de documentos | | |
| S06.T | Linha do tempo | `#/tiempo` | cronologia com fontes | filtros por pessoa e por faixa horária, legenda de tipo (Registro/Depoimento/Documento), eventos com hora, tag de fonte (DOC-04, EV-03), pessoas, "+ nota" | preenchido |
| S06.N | Notas | `#/notas` | caderno | textarea com autosave local, "Apagar notas" | vazio |
| S07 | Ficha do suspeito | dentro de `#/sospechosos` | detalhe da pessoa | foto, "Ficha 02/03", depoimento em citação, relação com a vítima, motivo aparente, informações relevantes (bullets), documentos relacionados (com ponto vermelho = não lido), "Anotar", "Próximo: X" | preenchido |
| S08 | Evidência | dentro de `#/evidencias` | detalhe do indício | foto grande com zoom, texto, "Anotar" | preenchido |
| S09 | Documento | dentro de `#/documentos` | leitura de documento | (visto só parcialmente) | |
| S10 | Acusação formal | `#/acusacion` | 4 perguntas | tela de confirmação ("o envio é definitivo"), stepper com 4 segmentos, P1 quem (radio com foto, mais uma opção falsa), P2 motivo (radio), P3 hora (radio), P4 evidências (checkbox, de 2 a 6 entre ~13), Voltar/Próximo | preenchido |
| S12 | Página de jogo | `app/#/juegos/:slug` | instruções do jogo | voltar, título, nº de pessoas, nº de itens, "Começar a jogar", "Como se joga" (lista), "Ver as N perguntas" | preenchido |

**Layout dentro do caso:** sidebar fixa (Dossiê, Cena, Suspeitos, Evidências, Documentos, Tempo, Notas, e Acusação destacada em vermelho no rodapé). Header com "voltar", rótulo ("DOSSIÊ LIVRE") e título, mais o botão "← Etapa N" para voltar ao modo guiado. Gaveta lateral de notas acessível de qualquer tela.

## Fluxos

```
F01 Membro resolve um caso (loop principal)
    S00 → S01 → S05 intro → S06.1 briefing → S06.2 suspeitos (abre S07 ×3)
    → S06.3 cena (abre S08 ×4) → S06.4 documentos (abre S09 ×9)
    → S06.5 revisão + linha do tempo → S10 acusação (4 perguntas) → S06.7 resolução
    cliques no caminho feliz: ~30 (3 fichas + 4 evidências + 9 docs + 4 respostas + navegação)
    bordas: sair no meio e voltar (o progresso fica salvo localmente: "Continuar na etapa 5"),
            pular etapas (as rotas paso/6 e paso/7 voltam para a 5 = gating),
            acusar com menos de 2 evidências (bloqueado), reiniciar o caso

F02 Investigação livre
    S06.X dossiê → qualquer seção → S07/S08/S09 → "Anotar" → S06.N
    bordas: material 0% vs 100%, notas vazias

F03 Anotar a partir de uma pista
    S07/S08/S09 "Anotar" ou "+ nota" na linha do tempo → gaveta de notas pré-preenchida com a referência
    bordas: notas salvas só neste dispositivo (perdidas ao trocar de aparelho)

F04 Cruzar horários
    S06.T → filtro por pessoa → filtro por faixa → clicar na fonte (DOC-xx) → abre o documento

F05 Jogar um jogo de casal/grupo
    S02 → filtro → S12 → "Começar a jogar" → (cartas/perguntas, não visto)

F06 Trocar idioma
    S05 seletor ES / PT-BR
```

## Componentes

| componente | variantes | estados | telas |
| --- | --- | --- | --- |
| Sidebar do app | principal (Início, Casos, Jogos, Bônus, Livros) / do caso | item ativo com barra dourada | todas |
| CaseCard | caso / filme / em breve | normal, hover, placeholder | S01 |
| DifficultyBadge | Fácil / Média / Difícil / Extremo | | S01, S05 |
| DurationBadge | "15–25 min" | | S01, S05 |
| GameCard / BonusCard | com/sem selo +18 | | S02, S03 |
| FilterChips | | ativo/inativo | S02, S06.T |
| BookCard | capa tipográfica | | S04 |
| "O que fazer aqui" (callout) | | | S06.1–5 |
| ProgressCounter | "0 de 3 fichas abertas" | 0 / parcial / completo | S06.x |
| StageProgress | 7 segmentos | atual / feito / bloqueado | S10 |
| SuspectCard + SuspectDetail | | não aberto / aberto | S06.2, S07 |
| SceneHotspotImage | marcador indício (amarelo, nº) / referência (branco, letra) | não visto / visto | S06.3, S06.E |
| EvidenceItem + EvidenceDetail (com zoom) | físico / foto-gravação | lido / não lido | S06.3, S08 |
| DocumentItem + DocumentViewer | relatório / depoimento / registro (ícone) | lido / não lido (ponto vermelho) | S06.4, S09 |
| Timeline + TimelineEvent | Registro / Depoimento / Documento | filtrado | S06.T |
| SourceTag | DOC-04, EV-03, INT-02 | clicável | S06.T, S07 |
| NotesDrawer / NotesPage | | vazio / com texto, autosave | global |
| Botão "Anotar" | | | S07, S08, S09 |
| AccusationWizard | radio com avatar / radio texto / checkbox com mín.–máx. | Próximo desativado até responder | S10 |
| OfficialDocHeader | carimbo "RESERVADO", nº de processo | | S06.1 |
| Botões | primário vermelho, secundário contorno, dourado (Próximo) | normal, desativado | todas |
| LangToggle | ES / PT-BR | | S05 |

**Visual:** tema escuro (quase preto), acentos em vermelho (CTA) e dourado/âmbar (progresso e etiquetas), títulos serifados elegantes, rótulos em monoespaçada caixa-alta, fotos realistas escuras. (O `/replica-design` refaz isso com paleta e fontes próprias.)

## Modelo de dados inferido

```
Case        id, number, kind (caso | filme), slug, title, tagline, cover_url,
            difficulty (facil|media|dificil|extremo), duration_min, duration_max,
            summary_what_happened, mission, status (publicado | em_breve), locale
            evidência: S01, S05 · confiança: alta

Victim      case_id, name, age, occupation, civil_status, habits…
            evidência: S06.1 · confiança: alta

Person      id, case_id, code (INT-02), name, full_name, age, role_label, photo_url,
            statement_quote, relation_to_victim, apparent_motive, relevant_facts[]
            evidência: S07 · confiança: alta

Evidence    id, case_id, code (EV-03), marker (1,2,3 | A,B), kind (indicio | referencia | foto | gravacao),
            title, location, image_url, body, hotspot_x, hotspot_y
            evidência: S06.3, S08 · confiança: alta (as coordenadas são um palpite)

Document    id, case_id, code (DOC-04), group (oficial | depoimento | registro), icon,
            title, subtitle, date, body (rico), person_ids[]
            evidência: S06.4, S07 · confiança: alta

TimelineEvent  id, case_id, at (datetime), type (registro | depoimento | documento),
               text, source_codes[], person_ids[]
               evidência: S06.T ("23 fatos com fonte") · confiança: alta

ReflectionQuestion  case_id, order, text           evidência: S06.5 · alta

AccusationQuestion  case_id, order, kind (who | motive | time | evidence),
                    prompt, min_select, max_select
AccusationOption    question_id, key, label, person_id?, is_correct
                    evidência: S10 (valores tipo "pilar", "m1", "e_corona") · confiança: alta

Resolution  case_id, body, per-question explanation   evidência: nenhuma (não visto) · PALPITE

Progress    (user|device), case_id, opened_ids[], current_stage, notes_text,
            accusation_answers, submitted_at, score
            evidência: "Guardado en este dispositivo", "Continuar en la etapa 5" · confiança: alta (hoje é localStorage)

Game        id, slug, title, subtitle, audience (casal | grupo), adult (bool),
            players_label, item_count, how_to_play[], items[]
            evidência: S02, S12 · confiança: alta (os itens são palpite)

Bonus       = Game com is_bonus      evidência: S03 · média
Book        id, category, title, author_line, cover, body    evidência: S04 · média
```

Não vi login. A área abriu sem senha. Provavelmente o acesso é por link do checkout (Hotmart/Kiwify ou similar). Isso é um **palpite**.

## O que não dá para clonar

- **Histórias, personagens, fotos e textos dos 22 casos**: são do original. É preciso escrever casos próprios. Esse é o maior custo do projeto.
- **"Casos inspirados em filmes"**: os 7 imitam franquias reais (máscaras de porcelana, acampamento de verão, laboratório do governo nos anos 80, "M" e as quatro amigas). Risco de propriedade intelectual. Fica fora, ou só com tramas realmente originais.
- **Livros**: são resumos de obras protegidas (Hare, Konnikova, Douglas, Bar-Joseph) e de casos reais com pessoas identificáveis. Fica fora do clone. No lugar, dá para escrever conteúdo autoral.
- **Jogos e bônus de casal/grupo**: a mecânica é genérica e pode ser feita, mas com perguntas e regras escritas por você.
- **Marca "Club de Detectives"** e o domínio: o `/replica-brand` cria uma marca nova.

## Tamanho

- **Telas:** ~14 de app (mais as views de detalhe) · **Fluxos:** 6 · **Entidades:** ~12
- **Partes difíceis:**
  1. **Conteúdo**: escrever casos com pistas que fechem (um caso bom tem ~16 materiais e 23 fatos cruzados). Cada caso leva dias.
  2. **Motor de caso orientado a dados**: um JSON por caso alimentando as 7 etapas, os hotspots, a linha do tempo, o gating de progresso e a correção da acusação.
  3. **Acesso pago**: liberar a área depois da compra (webhook da plataforma de pagamento) e salvar o progresso na conta, não só no aparelho.
- **Fácil:** catálogo, jogos de cartas e perguntas, notas, i18n PT-BR/ES.
- **Tamanho: M** (algumas semanas) para o motor e 3 casos próprios. Cada caso novo é conteúdo, não código.
