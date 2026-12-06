---
title: FastAPI on Embra
description: Deploy FastAPI (Python) on Embra - embra.toml with uvicorn, host 0.0.0.0, a /healthz route that reads the DB, SQL migrations.
sidebar:
  order: 5
---

The config comes from the `fastapi-postgres` template. Django has not been checked with Railpack, so it is not on this page.

## embra.toml

```toml
[build]
builder = "railpack"

[deploy]
port = 3000
health_path = "/healthz"
start = ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "3000"]
migrations = "migrations"
database = true
```

The template pins packages in `requirements.txt` (generated from `requirements.in`, no hashes yet).

## Health check

```python
@app.get("/healthz")
def healthz():
    try:
        with app.state.pool.connection(timeout=3) as conn:
            conn.execute("SELECT 1 FROM embra_sample LIMIT 1")
    except Exception:
        return JSONResponse({"ok": False}, status_code=503)
    return {"ok": True}
```

Embra sets `DATABASE_URL` when `database = true`. The health check must return 2xx with no redirect: [Health check](/en/huong-dan/chuan-bi-app/#health-check).

## Migrations

Files `migrations/NNNN_name.sql`; the template has `0001_init.sql`. Do not run migrations at startup. File rules and statement classes: [Database and migrations](/en/huong-dan/database-va-migration/). The template does not use Alembic or another ORM migration tool; this page does not cover converting from them to SQL.

## Common errors

| Error | Usual cause |
|---|---|
| [`HEALTHCHECK_FAILED`](/en/loi/#healthcheck_failed) | uvicorn listens on `127.0.0.1` and port 8000 by default: use `--host 0.0.0.0 --port 3000`; `/healthz` returns 3xx or 4xx |
| [`BUILD_FAILED`](/en/loi/#build_failed) | See the build log |
| [`MIGRATION_UNSUPPORTED`](/en/loi/#migration_unsupported) | The SQL file has a statement the gate does not support yet |
