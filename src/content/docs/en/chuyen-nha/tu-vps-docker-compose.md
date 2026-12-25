---
title: Move from a VPS or Docker Compose to Embra
description: Map docker-compose.yml, pm2 or systemd to embra.toml, get a Postgres dump from a container or server, then follow the shared migration steps.
sidebar:
  order: 3
---

This page maps `docker-compose.yml` (or pm2, systemd) to `embra.toml` and shows how to get a Postgres dump. For the remaining steps, follow [Move an existing app](/en/huong-dan/chuyen-app-co-san/).

## Compose, pm2, systemd → Embra

| Source | Embra | Note |
|---|---|---|
| `build`, `Dockerfile` | `[build] dockerfile` | A `Dockerfile` at the root is used automatically. Without one, Railpack auto-detects |
| `command` (Compose), `ExecStart` (systemd), `pm2 start …` | `[deploy] start` | Write it as an array: `["node", "dist/main.js"]` |
| `ports` | `[deploy] port` | Listen on `0.0.0.0` on that port, 1024–65535, default 3000. No need to publish a port |
| `healthcheck` | `[deploy] health_path` | Embra sends a `GET` to the path and needs 2xx |
| `environment`, `env_file`, `EnvironmentFile` | **Cài đặt → Secrets** (Settings → Secrets) → **"Dán .env"** (Paste .env) | See [Secrets](/en/huong-dan/secret/) |
| Second app service running in the background (queue worker) | `[processes.<name>]` | Count depends on your plan |
| crontab, systemd timer | `[cron.<name>]` | UTC, 5 fields, at least 5 minutes apart. Recheck times if your old crontab ran on local time |
| `postgres` service | `database = true` | A dedicated Postgres 18 per environment, `DATABASE_URL` set by Embra |
| `volumes`, writing files to disk | S3 bucket | The filesystem is read-only; only `/tmp` is writable. [Bucket](/en/huong-dan/luu-file/) |
| `redis` service | No equivalent | Embra only sets up Postgres (`database = true`) |

If an entrypoint script runs a `migrate` command at startup, remove it from `start` and move the schema to `migrations/NNNN_ten.sql`, because the app can't change the schema itself on Embra. See [Prepare your app](/en/huong-dan/chuan-bi-app/).

## Get a Postgres dump

Postgres in Compose:

```sh
docker compose exec -T <db-service> pg_dump --data-only --no-owner --no-acl -n public -U <db-user> <db-name> | gzip > data.sql.gz
```

Postgres installed directly on the VPS:

```sh
pg_dump --data-only --no-owner --no-acl -n public -d "<DATABASE_URL>" | gzip > data.sql.gz
```

Run the commands above **after** you stop writes on the old app, because data written after the dump is not in the file. Then import it as in [Import your Postgres data](/en/huong-dan/chuyen-app-co-san/#import-your-postgres-data).

## Next

The remaining steps (schema, secrets, import, domain) are in [Move an existing app to Embra](/en/huong-dan/chuyen-app-co-san/). If your database uses extensions, triggers, functions or views, read [this section](/en/huong-dan/chuyen-app-co-san/#database-with-extensions-triggers-functions-views) first, because a few statements in a `pg_dump` file need editing.
