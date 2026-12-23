---
title: Express trên Embra
description: Deploy Express (Node.js) lên Embra - embra.toml, listen 0.0.0.0 trên PORT, route /healthz đọc DB, migration SQL.
sidebar:
  order: 4
---

Cấu hình dưới đây lấy từ template `express-postgres`.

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

## Listen và health check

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

Giữ dòng `pool.on('error', …)`: Postgres ngắt một kết nối đang rảnh (ví dụ lúc restart) mà không có dòng này thì Node.js tắt cả app.

Embra tự đặt `DATABASE_URL` khi `database = true`. Health check phải trả 2xx và không được redirect: [Health check](/huong-dan/chuan-bi-app/#health-check).

## Migration

Viết migration thành file `migrations/NNNN_ten.sql`; template đã có sẵn `0001_init.sql`. Đừng chạy migration lúc start, vì migration đi qua gate. Nếu dùng Prisma thì xem [Database và migration](/huong-dan/database-va-migration/#dùng-prisma). Quy tắc file và nhóm câu lệnh cũng nằm ở trang đó.

## Lỗi hay gặp

| Lỗi | Thường do |
|---|---|
| [`HEALTHCHECK_FAILED`](/loi/#healthcheck_failed) | `app.listen(port)` không có `'0.0.0.0'`, port khác `[deploy] port`, `/healthz` redirect hoặc cần login |
| [`BUILD_FAILED`](/loi/#build_failed) | Xem build log |
| [`MIGRATION_UNSUPPORTED`](/loi/#migration_unsupported) | File SQL có câu lệnh gate chưa hỗ trợ |
