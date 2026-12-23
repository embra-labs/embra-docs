---
title: Express on Embra
description: Deploy Express (Node.js) on Embra - embra.toml, listen on 0.0.0.0 at PORT, a /healthz route that reads the DB, SQL migrations.
sidebar:
  order: 4
---

The config below comes from the `express-postgres` template.

## embra.toml

```toml
[build]
builder = "railpack"

[deploy]
port = 3000
health_path = "/healthz"
start = ["node", "server.js"]
migrations = "migrations"
database = true
```

## Listen and health check

```js
app.get('/healthz', async (_req, res) => {
  try {
    await pool.query('SELECT 1 FROM embra_sample LIMIT 1');
    res.status(200).json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
pool.on('error', (err) => console.error('Postgres:', err.message));
const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0');
```

Keep the `pool.on('error', …)` line: without it, Node.js exits the whole app when Postgres drops an idle connection, for example on a restart.

Embra sets `DATABASE_URL` itself when `database = true`. The health check must return 2xx and must not redirect: [Health check](/en/huong-dan/chuan-bi-app/#health-check).

## Migrations

Write migrations as files `migrations/NNNN_name.sql`; the template already has `0001_init.sql`. Don't run migrations at startup, because migrations go through the gate. If you use Prisma, see [Database and migrations](/en/huong-dan/database-va-migration/#using-prisma). File rules and statement classes are on that page too.

## Common errors

| Error | Usual cause |
|---|---|
| [`HEALTHCHECK_FAILED`](/en/loi/#healthcheck_failed) | `app.listen(port)` without `'0.0.0.0'`, a port other than `[deploy] port`, `/healthz` redirects or needs login |
| [`BUILD_FAILED`](/en/loi/#build_failed) | See the build log |
| [`MIGRATION_UNSUPPORTED`](/en/loi/#migration_unsupported) | The SQL file has a statement the gate does not support yet |
