---
title: Move from Railway to Embra
description: Map railway.json or railway.toml to embra.toml, get a Postgres dump out of Railway, then follow the shared migration steps.
sidebar:
  order: 1
---

This page maps your Railway config to `embra.toml` and shows how to get a Postgres dump. For the remaining steps, follow [Move an existing app](/en/huong-dan/chuyen-app-co-san/).

## Railway config → Embra

| Railway (`railway.json`, `railway.toml`) | Embra | Note |
|---|---|---|
| `build.builder` (`RAILPACK` or `DOCKERFILE`) | `[build] builder` (`"railpack"` or `"dockerfile"`) | Leave empty and Embra picks: it uses a `Dockerfile` if there is one |
| `build.dockerfilePath` | `[build] dockerfile` | Relative to `root` |
| `build.buildCommand` | None | Builds use Railpack auto-detection or your `Dockerfile`. Put a custom build command in the `Dockerfile` |
| `deploy.startCommand` | `[deploy] start` | Write it as an array: `["node", "dist/main.js"]` |
| `deploy.healthcheckPath` | `[deploy] health_path` | Must return 2xx; a redirect does not count |
| `deploy.healthcheckTimeout` | `[deploy] startup_grace_seconds` | 5–300, default 60 |
| `deploy.cronSchedule` | `[cron.<name>]` with `schedule` and `command` | UTC, 5 fields, at least 5 minutes apart. The free plan and the trial have no cron |
| Background service, no HTTP | `[processes.<name>]` | Count depends on your plan |
| `deploy.preDeployCommand` | None | See below |
| `deploy.restartPolicyType`, `deploy.restartPolicyMaxRetries`, `build.watchPatterns`, `deploy.multiRegionConfig` | No matching key in `embra.toml` | |
| Service root directory (monorepo) | `root` | |
| Variables | **Cài đặt → Secrets** (Settings → Secrets) → **"Dán .env"** (Paste .env) | See [Secrets](/en/huong-dan/secret/) |

### Pre-deploy command

Embra does not run any command before start. If your `preDeployCommand` runs migrations (`prisma migrate deploy`, `knex migrate`…), move the schema to `migrations/NNNN_ten.sql`, because Embra does not let the app change the schema and every migration goes through the migration gate. See [Prepare your app](/en/huong-dan/chuan-bi-app/) and [Run migrations safely](/en/huong-dan/migration-an-toan/).

For other commands (seed, cache warm-up), put them in app code at startup and make them safe to run repeatedly, because the app starts again after every deploy.

### Variables

- Drop `DATABASE_URL` and reference variables that point to the Postgres service (like `${{Postgres.DATABASE_URL}}`), because Embra sets `DATABASE_URL` itself when `database = true`.
- `RAILWAY_*` variables don't exist on Embra, so check whether the app reads them.

## Get a Postgres dump from Railway

1. Open the Postgres service → **Settings → Networking** → add **Public Access**. Railway creates a TCP Proxy and the `DATABASE_PUBLIC_URL` variable; the TCP Proxy incurs Network Egress charges.
2. Run this on your machine, replacing `<DATABASE_PUBLIC_URL>` with that variable's value:

   ```sh
   pg_dump --data-only --no-owner --no-acl -n public -d "<DATABASE_PUBLIC_URL>" | gzip > data.sql.gz
   ```

3. Import it as in [Import your Postgres data](/en/huong-dan/chuyen-app-co-san/#import-your-postgres-data). Turn Public Access off once the import is done, so the TCP Proxy stops incurring charges.

## Next

The remaining steps (schema, secrets, import, domain) are in [Move an existing app to Embra](/en/huong-dan/chuyen-app-co-san/). If your database uses extensions, triggers, functions or views, read [this section](/en/huong-dan/chuyen-app-co-san/#database-with-extensions-triggers-functions-views) first, because a few statements in a `pg_dump` file need editing.
