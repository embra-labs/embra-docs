---
title: Next.js trên Embra
description: Deploy Next.js (App Router) lên Embra - embra.toml, listen 0.0.0.0, health check route, NEXT_PUBLIC_* lúc build, migration với Postgres.
sidebar:
  order: 1
---

Cấu hình dưới đây lấy từ template `nextjs-postgres` (Next.js 16, Node 22).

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

| Việc | Cách làm |
|---|---|
| Listen | `next start -H 0.0.0.0 -p 3000`, khớp `[deploy] port`. Không có `-H 0.0.0.0` thì health check không tới được app |
| Health check | Route `app/healthz/route.js`, phải chạy lúc request |
| Biến lúc build | `NEXT_PUBLIC_*` đặt trong `[build] env`, không đặt secret. Xem [Biến môi trường](/huong-dan/bien-moi-truong/#biến-lúc-build) |
| `DATABASE_URL` | Embra đặt khi `database = true` |

## Route `/healthz`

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

`checkHealth` chạy `SELECT 1 FROM embra_sample LIMIT 1` và trả 200, nếu lỗi thì trả 503. Route phải trả 2xx và không được redirect: [Health check](/huong-dan/chuan-bi-app/#health-check).

## Migration

- Mỗi thay đổi schema là một file `migrations/NNNN_ten.sql`. Template đã có sẵn `migrations/0001_init.sql`.
- Dùng Prisma: sinh SQL bằng `npx prisma migrate diff --from-schema <schema cũ> --to-schema prisma/schema.prisma --script > migrations/000N_ten.sql` (lần đầu `--from-empty`), rồi đọc lại SQL trước khi commit. Chi tiết: [Database và migration](/huong-dan/database-va-migration/#dùng-prisma).
- Bỏ mọi lệnh migrate khỏi `start` và `build`, vì app không có quyền đổi schema và migration phải đi qua gate.

## Lỗi hay gặp

| Lỗi | Thường do |
|---|---|
| [`HEALTHCHECK_FAILED`](/loi/#healthcheck_failed) | Thiếu `-H 0.0.0.0`, port khác `[deploy] port`, route `/healthz` bị build tĩnh (thiếu `force-dynamic`) |
| [`BUILD_FAILED`](/loi/#build_failed) | `NEXT_PUBLIC_*` thiếu lúc build, lỗi type hoặc lint trong `next build` |
| [`MIGRATION_UNSUPPORTED`](/loi/#migration_unsupported) | File SQL có câu lệnh gate chưa hỗ trợ |
