-- Schema do clone (Postgres no Supabase). Migração 0001.
-- O conteúdo dos casos e jogos NÃO fica aqui: fica em arquivos versionados no repo
-- (content/cases/<slug>/<locale>.json), validados com Zod no build.
-- O banco guarda só o que é do usuário: acesso, progresso, notas e acusações.
-- Regras de acesso: RLS do Postgres (cada usuário só lê e escreve as próprias linhas).
-- Gabarito e resolução nunca vão ao navegador antes do envio; a correção roda no servidor.

create extension if not exists pgcrypto;

-- updated_at automático
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- 1. Perfil (1:1 com auth.users do Supabase)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  locale text not null default 'pt-BR' check (locale in ('pt-BR','es')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on profiles
  for each row execute function set_updated_at();

-- 2. Produtos vendidos (ex.: 'acesso-vitalicio', 'pack-casos-2')
create table products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'BRL' check (currency in ('BRL','USD','EUR')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger products_updated before update on products
  for each row execute function set_updated_at();

-- 3. Compras: espelho do checkout (Stripe ou Hotmart/Kiwify)
create table purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null, -- pode chegar antes da conta existir
  email text not null,
  product_id uuid not null references products(id) on delete restrict,
  provider text not null check (provider in ('stripe','hotmart','kiwify')),
  provider_ref text not null,                      -- id da sessão/transação no provedor
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null,
  status text not null check (status in ('paid','refunded','chargeback','pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_ref)                  -- webhook duplicado não cria compra duplicada
);
create index on purchases (user_id);
create index on purchases (lower(email));
create index on purchases (product_id);
create trigger purchases_updated before update on purchases
  for each row execute function set_updated_at();

-- 4. Direito de acesso: o que libera a área de membros
create table entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  purchase_id uuid references purchases(id) on delete set null,
  status text not null default 'active' check (status in ('active','revoked')),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index on entitlements (product_id);
create index on entitlements (purchase_id);
create trigger entitlements_updated before update on entitlements
  for each row execute function set_updated_at();

-- 5. Progresso por caso (substitui o localStorage do original; sincroniza entre aparelhos)
create table case_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_slug text not null,                         -- aponta para content/cases/<slug>
  current_stage smallint not null default 1 check (current_stage between 1 and 7),
  max_stage smallint not null default 1 check (max_stage between 1 and 7),
  opened_items text[] not null default '{}',       -- códigos: 'person:matias', 'EV-03', 'DOC-04'
  status text not null default 'in_progress'
    check (status in ('in_progress','accused','solved','failed')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, case_slug),
  check (current_stage <= max_stage)
);
create index on case_progress (user_id, updated_at desc);   -- "continuar de onde parou"
create trigger case_progress_updated before update on case_progress
  for each row execute function set_updated_at();

-- 6. Notas do detetive (uma por caso, texto livre com autosave)
create table case_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_slug text not null,
  body text not null default '' check (length(body) <= 50000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, case_slug)
);
create trigger case_notes_updated before update on case_notes
  for each row execute function set_updated_at();

-- 7. Acusações: definitivas, no máximo uma por tentativa
create table accusations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_slug text not null,
  attempt smallint not null default 1 check (attempt >= 1),  -- "reiniciar caso" abre nova tentativa
  who text not null,
  motive text not null,
  time_key text not null,
  evidence text[] not null check (cardinality(evidence) between 2 and 6),
  score smallint not null check (score between 0 and 4),     -- calculado no servidor
  result jsonb not null,                                     -- acerto por pergunta
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, case_slug, attempt)                       -- clique duplo não envia duas vezes
);
create index on accusations (user_id, case_slug);
create trigger accusations_updated before update on accusations
  for each row execute function set_updated_at();

-- 8. Respostas salvas de jogos (ex.: quiz de casal editável, checklist de encontros)
create table game_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_slug text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, game_slug)
);
create trigger game_saves_updated before update on game_saves
  for each row execute function set_updated_at();

-- 9. Webhooks recebidos (idempotência + auditoria)
create table webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  payload jsonb not null,
  processed_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, event_id)
);
create trigger webhook_events_updated before update on webhook_events
  for each row execute function set_updated_at();

-- ---------- RLS ----------
alter table profiles        enable row level security;
alter table products        enable row level security;
alter table purchases       enable row level security;
alter table entitlements    enable row level security;
alter table case_progress   enable row level security;
alter table case_notes      enable row level security;
alter table accusations     enable row level security;
alter table game_saves      enable row level security;
alter table webhook_events  enable row level security;   -- sem policy: só service role

create policy "perfil próprio" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "produtos ativos visíveis" on products
  for select using (active);

create policy "ver próprias compras" on purchases
  for select using (user_id = auth.uid());

create policy "ver próprio acesso" on entitlements
  for select using (user_id = auth.uid());

-- Progresso, notas e jogos: o dono lê e escreve
create policy "progresso próprio" on case_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notas próprias" on case_notes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "jogos próprios" on game_saves
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Acusação: o usuário só lê. A gravação é feita pelo servidor (service role)
-- depois de corrigir, para que o score não possa ser forjado.
create policy "ler próprias acusações" on accusations
  for select using (user_id = auth.uid());

-- Helper usado no middleware e nas server actions
create or replace function has_access(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from entitlements where user_id = uid and status = 'active')
$$;
