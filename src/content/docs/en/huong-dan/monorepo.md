---
title: 'Monorepo: frontend + API + Postgres'
description: One repo with a frontend (Astro, React), an API (NestJS) and Postgres, run as one service on Embra - folder layout, embra.toml, serve-static, build order, migrations, health check.
sidebar:
  order: 2.5
---

The setup that has been deployed on Embra is **one service**: NestJS serves the built frontend, and Embra runs one app per environment. The config comes from the `sample-astro-nest` repo (Astro 7 + React 19, NestJS 12, Prisma 7, Postgres).

## Repo layout

```
embra.toml
package.json            # Nest + build/start scripts
prisma/schema.prisma
prisma.config.ts
src/                    # Nest: main.ts, app.module.ts, health.controller.ts
migrations/             # 0001_init.sql, 0002_….sql
web/
  package.json          # frontend: separate package
  astro.config.mjs
  src/
```

`web/dist`, `dist` and `src/generated` are not committed (they are in `.gitignore`); the build creates them.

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

There is no `start`: the app runs the `start` script in `package.json` (`node dist/main.js`).

## Build: frontend first, then the API

The `build` script in the root `package.json` builds the frontend, generates the Prisma client, then builds Nest:

```json
{
  "scripts": {
    "build": "npm ci --prefix web && npm run build --prefix web && prisma generate && nest build",
    "start": "node dist/main.js"
  }
}
```

`web/` is a **separate package** (its own `package.json` and lockfile). In the sample, Astro 7 needs `cookie` 2.x while Express 5 inside Nest pulls `cookie` 0.7; in one package `astro build` fails.

## Nest serves the frontend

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

`src/main.ts`: listen on `0.0.0.0` at `PORT`, API under `/api`, `/healthz` at the root:

```ts
const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api', { exclude: ['healthz'] });
await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
```

## Health check

`/healthz` returns 200 and touches the DB:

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

Embra calls this route every 2 seconds and needs 3 consecutive 2xx: [Health check](/en/huong-dan/chuan-bi-app/#health-check).

## Migrations

| Task | How |
|---|---|
| Where the files go | `migrations/NNNN_name.sql`, the gate applies them on deploy |
| Generate SQL from Prisma | `npx prisma migrate diff --from-schema <schema cũ> --to-schema prisma/schema.prisma --script > migrations/000N_ten.sql` (use `--from-empty` the first time) |
| At startup | No `prisma migrate deploy`, no `synchronize: true`. The app role has no DDL rights |

Prisma adds the line `CREATE SCHEMA IF NOT EXISTS "public";`; the gate accepts exactly that line. File rules and statement classes: [Database and migrations](/en/huong-dan/database-va-migration/).

## A repo with several apps

Set `root` in `embra.toml`, or fill in **Thư mục gốc** (root directory) under **"Cấu hình nâng cao"** (advanced config) when creating the app. Embra builds the `root` directory, and `migrations` and `Dockerfile` are relative to `root`. The build context is only the contents of `root`, so files outside `root` are not available at build time.

<details>
<summary>Versions tried with the sample</summary>

- Node 24 (`engines` in both `package.json` files).
- TypeScript 6 for Nest (Nest CLI 12 does not run on TypeScript 7.0 yet); the frontend uses TypeScript 7.
- Prisma 7 with `@prisma/adapter-pg`: no engine download at build time. Prisma 6 needs the build to reach `binaries.prisma.sh` (it is on the list of hosts the build can reach, see [Prepare your app](/en/huong-dan/chuan-bi-app/)).

</details>

## Common errors

| Error | Usual cause |
|---|---|
| [`BUILD_FAILED`](/en/loi/#build_failed) | `astro build` fails because it shares a package with Nest (see above), or `prisma generate` is missing from `build` |
| [`HEALTHCHECK_FAILED`](/en/loi/#healthcheck_failed) | Nest listens on `127.0.0.1` or a port other than `PORT`; `serve-static` catches `/healthz` (missing `exclude`); the DB cannot connect yet |
| [`MIGRATION_UNSUPPORTED`](/en/loi/#migration_unsupported) | The SQL file has a statement the gate does not support yet |

## See also

- Per framework: [NestJS](/en/framework/nestjs/), [Astro](/en/framework/astro/)
- [Prepare your app](/en/huong-dan/chuan-bi-app/), [Environment variables](/en/huong-dan/bien-moi-truong/)
