---
title: Next.js on Embra
description: Deploy Next.js (App Router) on Embra - embra.toml, listen on 0.0.0.0, health check route, NEXT_PUBLIC_* at build time, migrations with Postgres.
sidebar:
  order: 1
---

The config below comes from the `nextjs-postgres` template (Next.js 16, Node 22).

## embra.toml

```toml
[build]
builder = "railpack"
env = { NEXT_TELEMETRY_DISABLED = "1" }

[deploy]
port = 3000
health_path = "/healthz"
start = ["node", "node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
migrations = "migrations"
database = true
```

| Task | How |
|---|---|
| Listen | `next start -H 0.0.0.0 -p 3000`, matching `[deploy] port`. Without `-H 0.0.0.0` the health check cannot reach the app |
| Health check | Route `app/healthz/route.js`, must run at request time |
| Build-time variables | Put `NEXT_PUBLIC_*` in `[build] env`, no secrets. See [Environment variables](/en/huong-dan/bien-moi-truong/#build-time-variables) |
| `DATABASE_URL` | Embra sets it when `database = true` |

## The `/healthz` route

```js
import { pool } from '../../lib/db.js';
import { checkHealth } from '../../lib/health.mjs';

// Phải chạy lúc request, không được build tĩnh: kết quả phụ thuộc DB.
export const dynamic = 'force-dynamic';

export async function GET() {
  const status = await checkHealth(pool);
  return Response.json({ ok: status === 200 }, { status });
}
```

`checkHealth` runs `SELECT 1 FROM embra_sample LIMIT 1` and returns 200, or 503 if it fails. The route must return 2xx and must not redirect: [Health check](/en/huong-dan/chuan-bi-app/#health-check).

## Migrations

- Each schema change is a file `migrations/NNNN_name.sql`. The template already has `migrations/0001_init.sql`.
- With Prisma, generate SQL with `npx prisma migrate diff --from-schema <schema cũ> --to-schema prisma/schema.prisma --script > migrations/000N_ten.sql` (`--from-empty` the first time) and read the SQL before you commit. Details: [Database and migrations](/en/huong-dan/database-va-migration/#using-prisma).
- Remove any migrate command from `start` and `build`, because the app has no right to change the schema and migrations must go through the gate.

## Common errors

| Error | Usual cause |
|---|---|
| [`HEALTHCHECK_FAILED`](/en/loi/#healthcheck_failed) | Missing `-H 0.0.0.0`, port other than `[deploy] port`, `/healthz` built statically (missing `force-dynamic`) |
| [`BUILD_FAILED`](/en/loi/#build_failed) | `NEXT_PUBLIC_*` missing at build time, type or lint errors in `next build` |
| [`MIGRATION_UNSUPPORTED`](/en/loi/#migration_unsupported) | The SQL file has a statement the gate does not support yet |
