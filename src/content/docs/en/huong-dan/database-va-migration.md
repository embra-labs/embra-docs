---
title: Database and migrations
description: Writing migrations that pass the migration gate - file rules, Prisma, how Embra classifies statements, when things go wrong.
sidebar:
  order: 4
---

Turning on Postgres, app permissions, backups: see [Database](/en/huong-dan/database/). A production migration end to end: [Running migrations safely](/en/huong-dan/migration-an-toan/).

## Writing migrations

Each schema change is a SQL file in the `migrations/` folder (change it with `[deploy] migrations` in `embra.toml`; `embra plan` reads `migrations_dir` in `embra.json`):

```
migrations/
  0001_init.sql
  0002_add_orders_status.sql
  0003_index_orders_created_at.sql
```

- Name files like **`NNNN_name.sql`** (4 digits) or **`YYYYMMDDHHMMSS_name.sql`** (14 digits, as Supabase does); the name uses lowercase letters, digits or `_`. Use one style for the whole folder. A `.sql` file with any other name fails the build, and the error names the file.
- Files run in name order. Embra only reads files directly in the folder, not subfolders.
- **Never edit a file that has already run.** For a further change, add a new file with a higher number.
- Each file runs in one transaction, so don't write `BEGIN` or `COMMIT`.
- Each file is at most 256 KiB; each deploy at most 100 files and 2 MiB in total.

### Using Prisma

Prisma stores migrations as `prisma/migrations/<timestamp>_<name>/migration.sql`, which Embra can't read. Remove `prisma migrate deploy` from the start command (keep `prisma generate` in the build), then pick one of two ways:

- **The repo already has Prisma migrations:** copy them into a flat folder, keeping Prisma's timestamps. After each `prisma migrate dev`, run it again and commit.
- **Write each file yourself:** generate SQL with `prisma migrate diff … --script > migrations/0002_name.sql`, read it, then commit.

<details>
<summary>Script to copy Prisma migrations</summary>

```sh
mkdir -p migrations
for d in prisma/migrations/*/; do
  [ -f "$d/migration.sql" ] || continue
  name=$(basename "$d" | tr 'A-Z-' 'a-z_' | tr -cd 'a-z0-9_')
  cp "$d/migration.sql" "migrations/$name.sql"
done
```

`prisma/migrations/20261027120000_init/migration.sql` becomes `migrations/20261027120000_init.sql`.

If the environment has already run 4-digit migrations (`0001_init.sql`), stay with 4 digits and keep counting: the two styles can't be mixed, and a file that has run can't be renamed.

</details>

A Dockerfile based on Alpine needs `RUN apk add --no-cache openssl` before Prisma will run. The build's network can download this package.

## How Embra checks migrations

Every plan with migrations is first **rehearsed on a snapshot of your data** before it runs for real, so if the rehearsal fails, production hasn't been touched. Embra puts each statement into a class, heavier further down the table. The plan shows the heaviest class among its files:

| Class | Group | Examples | Needs approval |
|---|---|---|---|
| A | Low risk | `CREATE TABLE`, nullable `ADD COLUMN`, `DROP INDEX`, `CREATE TYPE … AS ENUM`, `CREATE SEQUENCE`, `CREATE SCHEMA` | Production only |
| C | Locks a table for long | `CREATE INDEX` (without `CONCURRENTLY`), `ALTER COLUMN TYPE`, `SET NOT NULL`, adding a foreign key | Production only |
| D | Cannot run in a transaction | `CREATE INDEX CONCURRENTLY`: must be the only statement in its file | Production only |
| B | Changes or deletes data | `DROP TABLE`, `DROP COLUMN`, renaming a table or column, resetting or renaming a sequence, `UPDATE`, `DELETE`, `INSERT` | Always, staging included |
| P | Code that runs in the database | functions, procedures, triggers, views, materialized views, `DO` blocks | Always, staging included |
| E, F | **Not supported yet** | `CREATE TEMP SEQUENCE`, `CREATE DOMAIN`, `CREATE TYPE … AS (…)`, `CREATE SCHEMA … AUTHORIZATION`, `COPY`, `BEGIN`/`COMMIT`, functions in languages other than `sql` and `plpgsql` | Refused |

Production **always** needs an Owner or Admin to approve, even when there is no migration. If a migration may lose data, the approver must also type `CONFIRM_MIGRATION`.

### Functions, triggers, views

Embra runs this code on the snapshot too and counts the rows it deletes, so a `DO` block with a `DELETE` inside also shows the lost rows on the approval page. The approver still has to read the SQL, because the trial run only shows what happens to the data at that moment.

- For a `SECURITY DEFINER` function, add `SET search_path = ''` and write schema names in full (`public.orders`). Without it, the approval page shows a warning.
- `CREATE POLICY` is in the low-risk group. Enabling RLS on a table counts as changing data, because without a policy the app may not be able to read any row.
- `GRANT` accepts the app's role, `app_runtime`, plus `anon`, `authenticated` and `service_role` on a [Supabase database](/en/chuyen-nha/tu-supabase/). `GRANT … TO PUBLIC` and other roles are refused.

### Extensions

Write it in the migration and Embra installs the extension before running the file:

```sql
CREATE EXTENSION IF NOT EXISTS citext;
```

| Extension | Available |
|---|---|
| `citext`, `pg_trgm`, `pgcrypto`, `unaccent`, `uuid-ossp` | Yes |
| `vector` (pgvector) | Not yet. A migration with `vector` fails in the rehearsal |
| Others (PostGIS…) | Not yet. If you need one, email hello@embra.cloud with its name |

- `IF NOT EXISTS` is required.
- Embra installs into the schema `extensions` and sets `search_path` for you, so calling `uuid_generate_v4()` or using the `citext` type works as usual. To name the schema, use `WITH SCHEMA extensions`. Don't write `WITH SCHEMA public`, `VERSION` or `CASCADE`.
- `DROP EXTENSION` isn't needed. Leaving an extension in place doesn't affect the app.

## When something goes wrong

| Situation | What to do |
|---|---|
| Rehearsal failed (`MIGRATION_REHEARSAL_FAILED`) | Fix the migration file and push again |
| The migration ran but the new app failed | The old code keeps running on the new schema. Make the code compatible and deploy again |
| You need to rename or drop a column | Split it across several deploys: [Rename or drop a column without downtime](/en/huong-dan/expand-contract/) |
| The environment shows **"Cần xác minh dữ liệu"** (data needs checking, [`MIGRATION_UNKNOWN`](/en/loi/#migration_unknown)) | Embra isn't sure the migration finished, so it stops all changes and doesn't retry. Email hello@embra.cloud |

## Backups and restore

Moved to [Database](/en/huong-dan/database/#backups) and [Backups and restore checks](/en/huong-dan/backup-va-kiem-khoi-phuc/#database-backups).
