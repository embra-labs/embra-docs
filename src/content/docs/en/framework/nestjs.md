---
title: NestJS on Embra
description: Deploy a NestJS API on Embra - listen on 0.0.0.0 at PORT, a health check that touches the DB, Prisma migrations as SQL files, no synchronize at startup.
sidebar:
  order: 2
---

The config below comes from the [sample app](https://github.com/embra-labs/sample-astro-nest) (NestJS 12, Prisma 7). If Nest shares a repo with a frontend, see [Monorepo](/en/huong-dan/monorepo/).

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

In `package.json`, `"build"` runs `prisma generate && nest build` and `"start"` is `node dist/main.js`.

## Listen and health check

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

`setGlobalPrefix` excludes `healthz` from the prefix, so the health check is at `/healthz` instead of `/api/healthz`. Embra only calls the `health_path` you declared.

## Database and migrations

| Task | How |
|---|---|
| Connection | `DATABASE_URL` is set by Embra. The sample uses `@prisma/adapter-pg` |
| Migrations | Files `migrations/NNNN_name.sql`. Generate from Prisma: `npx prisma migrate diff --from-schema <schema cũ> --to-schema prisma/schema.prisma --script > migrations/000N_ten.sql` (`--from-empty` the first time) |
| At startup | No `prisma migrate deploy`, no `synchronize: true`. The app role has no DDL rights |

File rules and how the gate classifies statements: [Database and migrations](/en/huong-dan/database-va-migration/).

## Common errors

| Error | Usual cause |
|---|---|
| [`HEALTHCHECK_FAILED`](/en/loi/#healthcheck_failed) | `listen(port)` without `'0.0.0.0'`, a fixed port other than `[deploy] port`, DB not connected yet, `/healthz` under the `/api` prefix |
| [`BUILD_FAILED`](/en/loi/#build_failed) | `prisma generate` missing before `nest build` |
| [`MIGRATION_REHEARSAL_FAILED`](/en/loi/#migration_rehearsal_failed) | The SQL fails on the data copy |
