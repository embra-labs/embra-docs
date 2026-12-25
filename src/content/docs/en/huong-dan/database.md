---
title: Database
description: A dedicated Postgres per environment - turning it on, connecting, app permissions, backups.
sidebar:
  order: 3
---

## Turning on Postgres

Add to `embra.toml`:

```toml
[deploy]
database = true
```

On the first build with this line, Embra sets up a dedicated Postgres for the environment and then deploys the app, so the app has `DATABASE_URL` when it starts. You can turn it on from the start or after the first deploy.

| Item | Detail |
|---|---|
| Version | **PostgreSQL 18** |
| Connection string | Env var **`DATABASE_URL`**. Don't set it yourself |
| Network | Only the app in the same environment can connect; not exposed to the internet |
| App permissions | Only **read/write data** (SELECT, INSERT, UPDATE, DELETE), no creating or altering tables. The schema only changes through migrations |
| Size, RAM | Usage plan: disk billed as measured, RAM billed by real use. Old pool plan: taken from the pool, a new Postgres gets 1.5 GB of disk. It can grow later: [Resizing a database](#resizing-a-database) |
| Extensions | `citext`, `pg_trgm`, `pgcrypto`, `unaccent`, `uuid-ossp`, enabled in a migration. [Extensions](/en/huong-dan/database-va-migration/#extensions) |

:::note
If you later remove `database = true` from `embra.toml`, the existing database is **not** detached or deleted.
:::

## Resizing a database

This is for usage-plan and pool-plan workspaces, on production or staging environments. You need the resize permission (Owner, Admin or Developer); other roles don't see the button.

1. Open the database's panel → the **"Cỡ database"** (database size) card.
2. Click **"Đổi cỡ…"** (resize).
3. Increase **RAM** (128 MiB per step) and/or **Disk** (1 GB per step). The dialog shows the pool's **"RAM còn trống"** and **"Disk còn trống"** (free RAM, free disk).
4. Click **"Đổi cỡ"**.

- You can only grow it. Usage plan: up to the 2 GiB RAM and 50 GB disk ceilings ([RAM and disk ceilings](/en/huong-dan/goi-gioi-han-va-hoa-don/#ram-and-disk-ceilings)). Old pool plan: within the free part of the pool; if it is full, increase the pool first, see [Increasing and lowering the pool](/en/huong-dan/goi-gioi-han-va-hoa-don/#increasing-and-lowering-the-pool).
- Resizing does not restart Postgres (the dialog says **"Khởi động lại"** (restart): **Không** (none)).
- `shared_buffers` is applied only at the next Postgres start. Until then the extra RAM is available, but `shared_buffers` still has its old value.
- Embra **cannot shrink a database yet**, neither RAM nor disk.
- Previews and forks keep the size they were created with and can't be resized.

## Backups

Every environment with Postgres is backed up automatically, and you don't need to turn anything on.

| Item | Detail |
|---|---|
| Continuous | WAL records every change, pushed to backup at least every minute |
| Full backup | Every 7 days, the 2 latest kept |
| Restore tests | Paid plans every day on an isolated copy, with the measured RTO; every week from the offsite copy. Details in [Database backups](/en/huong-dan/backup-va-kiem-khoi-phuc/#database-backups) |
| Location | On the server, on a separate disk from the database, plus a copy on Cloudfly object storage in Hanoi (synced about every minute) |
| Restore | To a point in time, previewed first, then approved by an Owner or Admin. Not to a moment before a migration that has already run |

Backup details: [Backups and restore checks](/en/huong-dan/backup-va-kiem-khoi-phuc/#database-backups). Restore and export: [Rollback and restoring backups](/en/huong-dan/rollback-va-khoi-phuc/).

## See also

- [Database and migrations](/en/huong-dan/database-va-migration/)
- [Running migrations safely](/en/huong-dan/migration-an-toan/)
