#!/usr/bin/env bash
# Build da Vercel (package.json "vercel-build"). Roda as migrações ANTES do build:
#  - produção: obrigatório ter MIGRATION_DATABASE_URL (conexão DIRETA do Supabase, porta 5432);
#  - prévias: só migram se tiverem MIGRATION_DATABASE_URL própria (banco de staging), nunca o de produção.
set -euo pipefail
if [ -n "${MIGRATION_DATABASE_URL:-}" ]; then
  echo "▶ migrações ($VERCEL_ENV)"
  DATABASE_URL="$MIGRATION_DATABASE_URL" npx tsx scripts/migrate.ts --seed
elif [ "${VERCEL_ENV:-}" = "production" ]; then
  echo "✗ MIGRATION_DATABASE_URL ausente em produção: deploy interrompido" >&2
  exit 1
else
  echo "· sem MIGRATION_DATABASE_URL: migrações puladas ($VERCEL_ENV)"
fi
npm run build
