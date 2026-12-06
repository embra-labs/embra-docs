---
title: FastAPI trên Embra
description: Deploy FastAPI (Python) lên Embra - embra.toml với uvicorn, host 0.0.0.0, route /healthz đọc DB, migration SQL.
sidebar:
  order: 5
---

Cấu hình dưới đây lấy từ template `fastapi-postgres`. Trang này không có Django vì Django chưa được kiểm với Railpack.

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

Template ghim version package trong `requirements.txt`, file này sinh từ `requirements.in` và chưa có hash.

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

Embra tự đặt `DATABASE_URL` khi `database = true`. Health check phải trả 2xx và không được redirect: [Health check](/huong-dan/chuan-bi-app/#health-check).

## Migration

Viết migration thành file `migrations/NNNN_ten.sql`; template đã có sẵn `0001_init.sql`. Đừng chạy migration lúc start, vì migration đi qua gate. Quy tắc file và nhóm câu lệnh nằm ở [Database và migration](/huong-dan/database-va-migration/). Template không dùng Alembic hay công cụ migration của ORM khác, và trang này không hướng dẫn chuyển từ chúng sang SQL.

## Lỗi hay gặp

| Lỗi | Thường do |
|---|---|
| [`HEALTHCHECK_FAILED`](/loi/#healthcheck_failed) | uvicorn mặc định nghe `127.0.0.1` và port 8000: cần `--host 0.0.0.0 --port 3000`; `/healthz` trả 3xx hoặc 4xx |
| [`BUILD_FAILED`](/loi/#build_failed) | Xem build log |
| [`MIGRATION_UNSUPPORTED`](/loi/#migration_unsupported) | File SQL có câu lệnh gate chưa hỗ trợ |
