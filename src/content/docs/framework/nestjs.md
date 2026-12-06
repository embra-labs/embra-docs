---
title: NestJS trên Embra
description: Deploy NestJS API lên Embra - listen 0.0.0.0 trên PORT, health check chạm DB, Prisma migration thành file SQL, không synchronize lúc start.
sidebar:
  order: 2
---

Cấu hình dưới đây lấy từ [app mẫu](https://github.com/embra-labs/sample-astro-nest) (NestJS 12, Prisma 7). Nếu Nest nằm chung repo với frontend thì xem [Monorepo](/huong-dan/monorepo/).

## embra.toml

```toml
[build]
builder = "railpack"

[deploy]
port = 3000
health_path = "/healthz"
migrations = "migrations"
database = true
```

Trong `package.json`, `"build"` chạy `prisma generate && nest build` và `"start"` là `node dist/main.js`.

## Listen và health check

```ts
// src/main.ts
const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api', { exclude: ['healthz'] });
await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
```

```ts
// src/health.controller.ts
@Controller('healthz')
export class HealthController {
  constructor(private readonly db: PrismaService) {}
  @Get()
  async health() {
    await this.db.$queryRaw`SELECT 1`;
    return { ok: true };
  }
}
```

`setGlobalPrefix` loại `healthz` ra khỏi prefix, để health check nằm ở `/healthz` thay vì `/api/healthz`. Embra chỉ gọi đúng `health_path` đã khai.

## Database và migration

| Việc | Cách làm |
|---|---|
| Kết nối | `DATABASE_URL` do Embra đặt. Mẫu dùng `@prisma/adapter-pg` |
| Migration | File `migrations/NNNN_ten.sql`. Sinh từ Prisma: `npx prisma migrate diff --from-schema <schema cũ> --to-schema prisma/schema.prisma --script > migrations/000N_ten.sql` (lần đầu `--from-empty`) |
| Lúc start | Không `prisma migrate deploy`, không `synchronize: true`. Role của app không có quyền DDL |

Quy tắc file và cách gate phân loại: [Database và migration](/huong-dan/database-va-migration/).

## Lỗi hay gặp

| Lỗi | Thường do |
|---|---|
| [`HEALTHCHECK_FAILED`](/loi/#healthcheck_failed) | `listen(port)` không có `'0.0.0.0'`, port cố định khác `[deploy] port`, DB chưa kết nối được, `/healthz` nằm dưới prefix `/api` |
| [`BUILD_FAILED`](/loi/#build_failed) | Thiếu `prisma generate` trước `nest build` |
| [`MIGRATION_REHEARSAL_FAILED`](/loi/#migration_rehearsal_failed) | SQL chạy lỗi trên bản copy data |
