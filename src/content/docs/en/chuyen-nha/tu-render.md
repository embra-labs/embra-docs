---
title: Move from Render to Embra
description: Map render.yaml (Blueprint) to embra.toml, get a Postgres dump out of Render, then follow the shared migration steps.
sidebar:
  order: 2
---

This page maps `render.yaml` to `embra.toml` and shows how to get a Postgres dump. For the remaining steps, follow [Move an existing app](/en/huong-dan/chuyen-app-co-san/).

## Render Blueprint → Embra

| Render (`render.yaml`) | Embra | Note |
|---|---|---|
| `type: web` | `[deploy]` | The main web app of the environment |
| `type: worker` | `[processes.<name>]` | Lowercase letters and digits, up to 16 characters, not `web` |
| `type: cron` + `schedule` | `[cron.<name>]` with `schedule` and `command` | UTC, 5 fields, at least 5 minutes apart. The free plan and the trial have no cron |
| `type: pserv`, `type: keyvalue` | No matching declaration in `embra.toml` | Embra only sets up Postgres (`database = true`) |
| `runtime: docker`, `dockerfilePath` | `[build] builder = "dockerfile"`, `[build] dockerfile` | A `Dockerfile` at the root is used automatically |
| `runtime: node`, `python`… | Railpack auto-detection | To force it, set `[build] builder = "railpack"` |
| `rootDir` | `root` | |
| `buildCommand` | None | Put it in the `Dockerfile` if needed |
| `startCommand` | `[deploy] start` | Write it as an array: `["node", "dist/main.js"]` |
| `healthCheckPath` | `[deploy] health_path` | Must return 2xx; a redirect does not count |
| `preDeployCommand` | None | See below |
| `envVars` | **Cài đặt → Secrets** (Settings → Secrets) → **"Dán .env"** (Paste .env) | See below |
| `databases` | `database = true` | A dedicated Postgres per environment |

### Pre-deploy command

Embra does not run any command between build and start. If your `preDeployCommand` runs migrations, move the schema to `migrations/NNNN_ten.sql`, because the app is not allowed to change the schema and every migration goes through the migration gate. See [Prepare your app](/en/huong-dan/chuan-bi-app/) and [Run migrations safely](/en/huong-dan/migration-an-toan/).

For other commands (seed, cache warm-up), put them in app code at startup and make them safe to run repeatedly, because the app starts again after every deploy.

### Env vars

- Drop `fromDatabase` (the Render Postgres connection string), because Embra sets `DATABASE_URL` itself.
- With `generateValue: true` and `sync: false`, the values live in the Render dashboard, not in `render.yaml`. If the app must keep the old values (sessions, encrypted data), copy the running values from the dashboard into Secrets.
- `RENDER_*` variables don't exist on Embra, so check whether the app reads them.

## Get a Postgres dump from Render

1. Copy the database's **external database URL** from the Render dashboard.
2. Run this on your machine, replacing `<EXTERNAL_DATABASE_URL>`:

   ```sh
   pg_dump --data-only --no-owner --no-acl -n public -d "<EXTERNAL_DATABASE_URL>" | gzip > data.sql.gz
   ```

3. Import it as in [Import your Postgres data](/en/huong-dan/chuyen-app-co-san/#import-your-postgres-data).

The export from Render's **Recovery** page (`.dir.tar.gz`, directory format) and dumps without `--data-only` cannot be imported, because Embra only accepts plain data-only SQL.

## Next

The remaining steps (schema, secrets, import, domain) are in [Move an existing app to Embra](/en/huong-dan/chuyen-app-co-san/). If your database uses extensions, triggers, functions or views, read [this section](/en/huong-dan/chuyen-app-co-san/#database-with-extensions-triggers-functions-views) first, because a few statements in a `pg_dump` file need editing.
