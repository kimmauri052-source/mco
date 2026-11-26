# Componentes

Base acessível: **Radix UI** (via shadcn/ui) para Dialog, Sheet, RadioGroup, Checkbox, Tabs e Tooltip. Ícones: **Lucide** (ISC). Nenhum ícone, foto, ilustração ou texto do original. As fotos dos casos são próprias (fotografia encomendada ou imagem gerada com licença comercial).

Convenções:
- Classes Tailwind só com tokens (`bg-surface`, `text-muted`, `border-border`, `rounded-md`). Nada de hex no componente.
- Todo controle tem `:focus-visible` com anel de 2px `focus`. Alvo de toque mínimo de 44×44 px no mobile.
- Movimento: `fast` em hover/press e `base` em abrir/fechar. Tudo some com `prefers-reduced-motion`.
- Telas: os IDs são os de `replica/recon.md`.

---

```
Button
  variants  primary (bg accent, text on-accent) · secondary (borda border, texto text, bg transparente)
            · highlight (bg highlight, text on-highlight: o "Próximo" do assistente) · danger-outline
            (borda e texto danger: o "Acusação" da sidebar) · ghost (só texto, hover surface-raised)
  sizes     sm 32px · md 40px · lg 48px. Padding x 16/20/24. Ícone 16/18/20 com gap 8
  states    default, hover (claro +6%), active (escala .98), focus-visible (anel focus),
            disabled (opacidade .4, cursor not-allowed; NÃO usar um tom apagado do highlight: o original
            usa e fica ilegível), loading (spinner no lugar do ícone, label mantido, aria-busy)
  tokens    radius md · font sm/600 · motion fast
  a11y      <button> de verdade ou <a> quando navega. Loading mantém o texto para leitores de tela
  used on   S01 "Começar", S05 "Começar investigação", S07 "Anotar"/"Próximo", S10 Voltar/Próximo, S06.X "Reiniciar"
```

```
AppSidebar
  variants  app (Início, Casos, Jogos, Bônus, Livros*) · caso (Dossiê, Cena, Suspeitos, Evidências,
            Documentos, Tempo, Notas + Acusação fixa no rodapé)
  layout    largura 232px, bg bg-sidebar, borda direita border. Topo: marca (app) ou nº + título do caso
  item      altura 40, radius md, ícone 18 + label sm. Ativo: bg surface-raised, texto highlight,
            barra de 3px highlight à esquerda
  states    default, hover (bg surface), ativo, focus-visible, com badge de contagem opcional
  mobile    < lg: some. Vira barra inferior com 5 itens (app) ou Sheet aberto por botão "Menu" (caso)
  a11y      <nav aria-label>, item ativo com aria-current="page"
  used on   todas
  * Livros fica fora do clone (ver recon)
```

```
PageHeader (dentro do caso)
  layout    altura 56, borda inferior border. Esquerda: botão voltar (ghost, ícone ChevronLeft, aria-label "Voltar"),
            rótulo label/subtle ("DOSSIÊ LIVRE") e título sm/600. Direita: "← Etapa N" (secondary sm)
  used on   S06.X–S09, S10
```

```
CaseCard
  variants  caso · filme · em-breve (sem imagem, borda tracejada, label "Em breve", não clicável)
  anatomy   capa 16:10 (object-cover, gradiente bg na base) · label "CASO #002" (label, accent)
            · título xl display · tagline sm muted (máx. 3 linhas) · DifficultyBadge + DurationBadge · Button primary lg full
  states    default, hover (capa scale 1.03, borda border-input), focus-within, concluído (selo "Resolvido" success
            + pontuação), em andamento (barra de progresso highlight + "Continuar na etapa N")
  layout    grid 1 / 2 / 3 colunas (sm / lg / xl), gap 24
  a11y      card inteiro clicável com UM link (o do título; o botão é visual, com aria-hidden no wrapper extra)
  used on   S01, S00 ("continuar")
```

```
Badge
  variants  difficulty (Fácil success · Média warning · Difícil danger · Extremo danger com ícone Flame)
            · duration (ícone Clock + "15–25 min") · tag (Em casal / Em grupo) · adult (+18, borda danger)
            · unread (ponto 8px unread-dot, com texto sr-only "não lido")
  tokens    xs/500, radius pill, padding 4×10, bg surface-raised
  a11y      a cor nunca é a única informação: sempre há texto
  used on   S01, S02, S03, S05, S07
```

```
FilterChips
  states    default (borda border), selecionado (bg highlight, text on-highlight), hover, focus-visible
  a11y      grupo de toggle buttons com aria-pressed; o filtro vai na URL (?filtro=casal)
  used on   S02, S06.T (pessoa e faixa)
```

```
Callout "O que fazer aqui"
  anatomy   label "O QUE FAZER AQUI" (label, highlight) + texto base. Borda esquerda 3px highlight, bg surface
  used on   S06.1–S06.5
```

```
ProgressCounter
  variants  texto ("2 de 3 fichas abertas") · barra (altura 4, bg surface-raised, preenchimento highlight)
            · completo (ícone Check success)
  a11y      barra com role="progressbar" e aria-valuenow/max; texto sempre visível
  used on   S06.2–S06.4, S06.X
```

```
StageStepper (7 etapas)
  anatomy   7 segmentos de 4px com gap 4 + label "ETAPA 3 DE 7 · CENA" (label, highlight)
  states    feita (highlight) · atual (highlight + brilho) · bloqueada (surface-raised)
  a11y      <ol> com aria-label "Progresso da investigação"; etapa atual com aria-current="step"
  used on   S06.1–S06.5, S10
```

```
OfficialDocHeader
  anatomy   linha mono xs subtle com órgão fictício · nº do processo · carimbo "RESERVADO"
            (borda danger, rotação -4°, label) · grade 2×2 de campos (label + sm)
  notas     órgão, siglas e processo são inventados para cada caso. Nunca use nome de polícia ou órgão real
  used on   S06.1, S09
```

```
VictimCard / SuspectCard / SuspectDetail
  SuspectCard   foto 3:4 com gradiente, label "SUSPEITO" (highlight), nome xl display, linha sm muted.
                Estados: não aberto (Badge unread) · aberto (ícone Check) · hover · focus-visible
  SuspectDetail duas colunas (lg) ou empilhado: foto + "FICHA 02/03" · Depoimento (quote, borda esquerda highlight)
                · Ficha (lista label/valor em surface) · Informações relevantes (lista com marcador losango highlight)
                · Documentos relacionados (DocumentItem) · rodapé: "Anotar" (secondary) + "Próximo: Nome" (secondary com seta)
  a11y          abre como rota própria (/suspeitos/[id]), não modal: dá para usar o "voltar" e compartilhar o link
  used on       S06.1, S06.2, S07
```

```
SceneHotspotImage
  anatomy   imagem (aspect fixo) + marcadores absolutos em % (x, y)
            · indício: círculo 32px bg marker-clue, número xs/700 on-highlight
            · referência: círculo 32px bg marker-ref, letra
            + legenda sm muted abaixo
  states    não visto (pulso suave) · visto (sem pulso, anel success) · hover/focus (escala 1.1 + Tooltip com o título)
  interação clique/Enter abre o EvidenceDetail; referência abre um Popover com o texto curto
  a11y      cada marcador é <button aria-label="Indício 2: Cachecol vermelho">; a lista abaixo da foto
            é a alternativa para quem não enxerga a imagem; alt descritivo na foto
  mobile    marcadores com no mínimo 36px; pinça para zoom via botão "Ampliar" (Dialog em tela cheia)
  used on   S06.3, S06.E
```

```
EvidenceItem / EvidenceDetail
  EvidenceItem  linha 64px: marcador (1/2/3 ou C1) · título sm/600 · local xs muted · unread dot · ChevronRight
  EvidenceDetail imagem grande com botão Ampliar (Dialog full) · texto base · "Anotar"
  used on       S06.3, S06.V, S08
```

```
DocumentItem / DocumentViewer
  DocumentItem  ícone Lucide por tipo (FileText relatório, Mic depoimento, Phone ligações, DoorOpen acessos,
                Receipt comprovantes, Wine verificação) num quadrado 36 bg surface-raised · título sm/600
                · "DOC-04 · subtítulo" mono xs subtle · unread dot · ChevronRight
  grupo         cabeçalho label + contador "0/2"
  DocumentViewer largura reading-max, OfficialDocHeader + corpo markdown (tabelas para registros, transcrição em
                quote para depoimento) · rodapé "Anotar" + "Próximo documento"
  used on       S06.4, S06.D, S07, S09
```

```
Timeline
  anatomy   filtros (FilterChips: pessoas + faixas) · legenda dos 3 tipos · cabeçalho de dia (label)
            · TimelineEvent: hora mono base/600 · tipo Badge (Registro = success "objetivo",
              Depoimento = warning "testemunho", Documento = text "oficial") · texto sm · SourceTags · pessoas xs muted · "+ nota" (ghost sm)
  states    vazio após filtro ("Nenhum fato nessa faixa" + "Limpar filtros")
  a11y      <ol>, cada evento um <li> com <time datetime>; horários SEMPRE no fuso do caso
  used on   S06.5, S06.T
```

```
SourceTag
  anatomy   "DOC-04" mono xs, borda border, radius sm. É link para o documento/evidência
  used on   S06.T, S07
```

```
NotesDrawer / NotesPage
  NotesDrawer  Sheet à direita (420px; tela cheia no mobile) aberto pelo ícone NotebookPen no header ou por "Anotar"
  NotesPage    textarea autoexpansível, mono não; font base, bg surface, borda border-input
  states       vazio (placeholder com exemplo próprio) · digitando · salvando ("Salvando…") · salvo ("Salvo às 21:04")
               · erro ("Não foi possível salvar. Tentar de novo")
  "Anotar"     insere "[DOC-04] " numa linha nova e foca o fim
  ação         "Apagar notas" (danger-outline) pede confirmação em AlertDialog
  a11y         status de salvamento em aria-live="polite"
  used on      S06.N, global
```

```
AccusationWizard
  intro     tela de aviso: o que será perguntado, "o envio é definitivo" · Button secondary "Continuar investigando"
            + primary "Começar minha acusação"
  progress  4 segmentos (accent) + label "PERGUNTA 2 DE 4" (accent)
  pergunta  título xl display + ajuda sm muted
  OptionRow radio: altura mínima 64, bg surface, borda border, radius lg, círculo 20 + avatar 44 (opcional) + label base
            selecionado: borda highlight 2px, círculo preenchido · hover: borda border-input · focus-visible
  OptionRow checkbox: igual, com quadrado + contador "2/6 selecionadas"; ao chegar no máximo, as outras ficam disabled
            com aviso "Máximo de 6"
  ações     Voltar (secondary lg) · Próximo (highlight lg), disabled até ter resposta válida · na 4ª: "Enviar acusação"
            (primary) → AlertDialog de confirmação → loading → resultado
  a11y      RadioGroup/Checkbox do Radix (setas navegam), <fieldset><legend> por pergunta, erro em aria-live
  used on   S10
```

```
ResultScreen (resolução, nova: não vista no original)
  anatomy   pontuação "3 de 4" display · lista por pergunta (Check success / X danger + a resposta certa)
            · texto da resolução (reading-max) · "Voltar aos casos" + "Reiniciar caso"
  used on   S06.7
```

```
GameCard / GamePage
  GameCard  título lg · subtítulo sm muted · tags (Badge) · contagem xs · selo +18
  GamePage  voltar · título display · "2 pessoas · 15 perguntas" · Button primary "Começar a jogar"
            · "Como se joga" (lista ordenada) · "Ver as N perguntas" (Accordion)
  adulto    conteúdo +18 abre um AlertDialog de confirmação de idade uma vez por sessão
  used on   S02, S03, S12
```

```
Dialog / Sheet / AlertDialog / Toast
  overlay   overlay a 70% · painel surface-raised, radius lg, shadow pop
  a11y      foco preso, Esc fecha, foco volta ao gatilho (Radix)
  Toast     canto inferior, bg surface-raised, borda border; success/danger com ícone; aria-live
```

```
EmptyState / Skeleton / ErrorState
  EmptyState  ícone 32 subtle + título lg + texto sm muted + ação opcional (ex.: notas vazias, filtro sem resultado)
  Skeleton    blocos surface-raised com shimmer (desligado em reduced-motion) para capa, card e linha de lista
  ErrorState  "Algo deu errado ao carregar o caso" + "Tentar de novo"
```

```
LangToggle
  variants  segmentado "PT · ES" no header da intro (S05) e no menu do usuário
  a11y      <button aria-pressed>; muda <html lang>
```
