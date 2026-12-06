---
title: 'Monorepo: frontend + API + Postgres'
description: Một repo có frontend (Astro, React) và API (NestJS) cùng Postgres chạy thành một service trên Embra - cấu trúc thư mục, embra.toml, serve-static, thứ tự build, migration, health check.
sidebar:
  order: 2.5
---

Cách đã được thử deploy trên Embra là chạy **một service**: NestJS phục vụ luôn frontend đã build, nên mỗi environment Embra chỉ chạy một app. Cấu hình dưới đây lấy từ [app mẫu](https://github.com/embra-labs/sample-astro-nest) (Astro 7 + React 19, NestJS 12, Prisma 7, Postgres).

## Cấu trúc repo

```
embra.toml
package.json            # Nest + script build/start
prisma/schema.prisma
prisma.config.ts
src/                    # Nest: main.ts, app.module.ts, health.controller.ts
migrations/             # 0001_init.sql, 0002_….sql
web/
  package.json          # frontend: package riêng
  astro.config.mjs
  src/
```

Bạn không commit `web/dist`, `dist` và `src/generated` (đã nằm trong `.gitignore`), vì build tự tạo ra chúng.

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

Không đặt `start` ở đây, vì app chạy bằng script `start` trong `package.json` (`node dist/main.js`).

## Build: frontend trước, rồi API

Script `build` ở `package.json` gốc build frontend trước, sau đó generate Prisma client, cuối cùng build Nest:

```json
{
  "scripts": {
    "build": "npm ci --prefix web && npm run build --prefix web && prisma generate && nest build",
    "start": "node dist/main.js"
  }
}
```

`web/` là **package riêng**, có `package.json` và lockfile riêng. Lý do là trong mẫu, Astro 7 cần `cookie` 2.x còn Express 5 trong Nest kéo `cookie` 0.7, nên để chung một package thì `astro build` lỗi.

## Nest phục vụ frontend

`src/app.module.ts`:

```ts
@Module({
  imports: [ServeStaticModule.forRoot({
    rootPath: join(__dirname, '..', 'web', 'dist'),
    exclude: ['/api{/*path}', '/healthz'],
  })],
  controllers: [HealthController /* … */],
  providers: [PrismaService],
})
export class AppModule {}
```

Trong `src/main.ts`, app nghe `0.0.0.0` trên `PORT`, đặt API dưới `/api` và để `/healthz` ở gốc:

```ts
const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api', { exclude: ['healthz'] });
await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
```

## Health check

Route `/healthz` trả 200 và chạm DB, nên health check cũng bắt được trường hợp app không kết nối được database:

```ts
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

Embra gọi route này mỗi 2 giây và cần 3 lần 2xx liên tiếp: [Health check](/huong-dan/chuan-bi-app/#health-check).

## Migration

| Việc | Cách làm |
|---|---|
| Nơi để file | `migrations/NNNN_ten.sql`, gate áp khi deploy |
| Sinh SQL từ Prisma | `npx prisma migrate diff --from-schema <schema cũ> --to-schema prisma/schema.prisma --script > migrations/000N_ten.sql` (lần đầu dùng `--from-empty`) |
| Lúc start | Không `prisma migrate deploy`, không `synchronize: true`. Role của app không có quyền DDL |

Prisma tự thêm dòng `CREATE SCHEMA IF NOT EXISTS "public";` vào SQL, và gate chấp nhận đúng dòng này. Quy tắc file và các nhóm câu lệnh: [Database và migration](/huong-dan/database-va-migration/).

## Repo có nhiều app

Đặt `root` trong `embra.toml` hoặc chọn **Thư mục gốc** ở **"Cấu hình nâng cao"** khi tạo app. Embra build thư mục `root`, còn `migrations` và `Dockerfile` được tính từ `root`. Build chỉ lấy nội dung thư mục `root` làm build context, nên file nằm ngoài `root` không có mặt lúc build.

<details>
<summary>Phiên bản đã thử với mẫu</summary>

- Node 24 (`engines` ở cả hai `package.json`).
- TypeScript 6 cho Nest (Nest CLI 12 chưa chạy với TypeScript 7.0); frontend dùng TypeScript 7.
- Prisma 7 với `@prisma/adapter-pg`: không tải engine lúc build. Prisma 6 cần build tải được `binaries.prisma.sh` (đã nằm trong danh sách host build đi tới được, xem [Chuẩn bị app](/huong-dan/chuan-bi-app/)).

</details>

## Lỗi hay gặp

| Lỗi | Thường do |
|---|---|
| [`BUILD_FAILED`](/loi/#build_failed) | `astro build` lỗi vì chung package với Nest (xem trên), hoặc thiếu `prisma generate` trong `build` |
| [`HEALTHCHECK_FAILED`](/loi/#healthcheck_failed) | Nest nghe `127.0.0.1` hoặc port khác `PORT`; `/healthz` bị `serve-static` bắt (thiếu `exclude`); DB chưa kết nối được |
| [`MIGRATION_UNSUPPORTED`](/loi/#migration_unsupported) | File SQL có câu lệnh gate chưa hỗ trợ |

## Xem thêm

- Từng framework: [NestJS](/framework/nestjs/), [Astro](/framework/astro/)
- [Chuẩn bị app](/huong-dan/chuan-bi-app/), [Biến môi trường](/huong-dan/bien-moi-truong/)
