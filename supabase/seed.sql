-- Dados iniciais. Rode depois das migrações: npm run db:seed
-- Preço provisório: defina o seu. Valores em centavos.
insert into products (code, name, price_cents, currency)
values ('acesso-vitalicio', 'Acesso vitalício', 4790, 'BRL')
on conflict (code) do nothing;
