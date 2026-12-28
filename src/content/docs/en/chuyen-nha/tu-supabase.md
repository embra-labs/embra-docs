---
title: Move a Supabase app to Embra
description: Deploy a repo with a supabase/ directory to Embra with Auth, REST, Storage and Realtime; change the API address and keys; which parts of Supabase don't run yet.
sidebar:
  order: 4
---

Embra runs Supabase Auth, REST, Storage and Realtime next to the environment's Postgres. The app keeps using `supabase-js`; you only change the API address and the keys.

## Check before you move

| Part of Supabase | On Embra |
|---|---|
| Postgres, RLS, functions, triggers | Yes. Files in `supabase/migrations/` go through the [migration gate](/en/huong-dan/database-va-migration/#how-embra-checks-migrations) |
| Auth | Email and password, 20 OAuth providers (Google, GitHub, Facebook, Apple, Discord…), TOTP MFA |
| Storage | Yes. Up to 32 MB per file. Images come back at full size; there is no image transformation yet |
| Realtime | `postgres_changes`, Broadcast and Presence |
| Edge Functions | Not yet. A repo with `supabase/functions/<name>/` fails to build. Move that code into the app's server and delete the directory |
| SMS sign-in, passkeys, web3, Auth hooks, third-party auth | Not yet. The build fails if one is on in `config.toml` |
| GraphQL, Vault, Studio | Not yet |
| Extensions | Only [these](/en/huong-dan/database-va-migration/#extensions) |
| Users and files you already have on Supabase | Yes, see [below](#existing-data). Each user signs in again once |

:::note[CLI commands]
CLI v0.1.5 does not have `embra db supabase`, `embra db supabase copy-files` and `embra logs --service`. The API address, keys and logs are in the console. Copying files needs a newer CLI, so if your app has user files, email hello@embra.cloud before you move.
:::

The five Supabase services use about 430 MiB of RAM even when nobody opens the app (measured on 28/12/2026), billed like [your app's RAM](/en/huong-dan/goi-gioi-han-va-hoa-don/#prices): about 109.000đ more per month.

The workspace must be on trial or on usage-based billing. PR previews and database forks don't work with this kind of database yet.

## Hand it to an AI agent

Claude Code, Cursor or Antigravity can check and change the repo. Open the repo and paste:

```text
Move this app from Supabase Cloud to Embra following https://docs.embra.cloud/en/chuyen-nha/tu-supabase.md.
Work on a new branch `move-to-embra`; don't push to main and don't change anything in the running Supabase project.
1. Compare the app with the table "Check before you move". If it uses something that isn't there yet, list it with file:line; don't rewrite it.
2. Check that supabase/migrations/ can rebuild every table, policy and function. Tell me what is missing.
3. Do "Change the repo" and "Create secrets for Auth". List secret names only, never values.
4. Run the build and tests, then summarise what you changed and what still blocks the move.
Stop there. I will get the keys, import the data and switch the domain myself.
```

Run this in Supabase's **SQL Editor** to see how much there is to move. It only reads:

```sql
select 'database' as muc, pg_size_pretty(pg_database_size(current_database())) as gia_tri
union all select 'user', count(*)::text from auth.users
union all select 'login: ' || provider, count(*)::text from auth.identities group by provider
union all select 'file: ' || bucket_id, count(*) || ', ' || coalesce(pg_size_pretty(sum((metadata->>'size')::bigint)), '0') from storage.objects group by bucket_id
union all select 'file > 32 MB', count(*)::text from storage.objects where (metadata->>'size')::bigint > 33554432
union all select 'extension', string_agg(extname, ', ' order by extname) from pg_extension;
```

## Change the repo

1. Add to `embra.toml`:

   ```toml
   [deploy]
   database = "supabase"
   ```

   Without this line Embra does not set up Supabase, even when the repo has a `supabase/` directory. Many apps still use a project on Supabase Cloud, so Embra doesn't guess.

2. Keep `supabase/migrations/` and `supabase/config.toml` as they are. Embra reads migrations from there, so don't copy them to `migrations/`. `supabase/seed.sql` does not run.

3. Find code that hard-codes `https://….supabase.co` or the anon key, and read env vars instead:

   ```js
   createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
   ```

   Embra sets these at build time and at run time, so you don't create secrets for them.

| Variables Embra sets | At build | At run |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_PUBLISHABLE_KEY` | Yes | Yes |
| The same three with the prefix `VITE_`, `NEXT_PUBLIC_`, `PUBLIC_`, `NUXT_PUBLIC_`, `REACT_APP_` | Yes | Yes |
| `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL` | No | Yes |

:::caution[Remove values of the old project]
Variables you set yourself are kept. If Secrets or `[build] env` still has the old project's `VITE_SUPABASE_URL`, the app keeps calling that project.
:::

<details>
<summary>Apps built with a Dockerfile</summary>

Build-time variables reach a `RUN` command only when you declare `ARG` before it:

```dockerfile
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
RUN npm run build
```

</details>

## Create secrets for Auth

The SMTP password, Google's client secret and the captcha secret can't be written in `config.toml`. Write `env(NAME)`, then create a secret with the same name in **Cài đặt → Secrets** (Settings → Secrets):

```toml
[auth.external.google]
enabled = true
client_id = "1234.apps.googleusercontent.com"
secret = "env(GOOGLE_SECRET)"
```

If a secret is missing, the build fails and names it. Embra does not read `.env` files in the repo.

If the app sends confirmation mail (`enable_confirmations = true`), configure `[auth.email.smtp]`: Embra has no shared mail server like Supabase Cloud. Without SMTP, password reset mail isn't sent either.

## Deploy

1. Create the app as in [Deploy from GitHub](/en/huong-dan/deploy-tu-github/). On the first build Embra also creates Postgres and the five Supabase services.
2. Read the plan and approve it. Supabase migrations usually contain functions and triggers, so an Owner or Admin has to approve in every environment.
3. Open **Kiến trúc** (Architecture) and click the **supabase** tile. You're done when all five services show **"Đang chạy"** (Running).
4. Copy **"Địa chỉ API"** (API address) from there. If you use Google or another provider, add this address to the redirect URIs on their side:

   ```txt
   https://<api-address>/auth/v1/callback
   ```

5. Try the app once end to end: sign up, sign in, upload a file, then open two tabs to see Realtime.

Mobile apps and dev machines don't get Embra's variables, so copy **"Địa chỉ API"** and **"Anon key"** into their config. With the CLI:

```sh
embra db supabase --env <project>/<env>
```

**"Service role key"** bypasses RLS: use it on a server only. For production it can be read only in the console.

## Existing data

After the deploy you have an empty database with all its tables. Accounts, data and files move afterwards, in the order below. Do a full run on staging first, because that tells you how long the app has to stop writing.

1. Copy the files while the old app keeps running. They pass through your machine, and the old project's key is never sent to Embra:

   ```sh
   export SUPABASE_SERVICE_ROLE_KEY="<service_role key of the old project>"
   export EMBRA_SERVICE_ROLE_KEY="<Service role key from the Embra console>"
   embra db supabase copy-files --env <project>/<env> --from https://<ref>.supabase.co
   ```

   The command creates missing buckets and leaves existing ones as they are. It can't copy files above 32 MB and lists them.

2. Stop writes on the old app (turn on a maintenance page). Run the command from step 1 again; this time it only copies files that are new or just changed.
3. Get the old project's connection string from the **Connect** button on Supabase (pick **Session pooler** if your network has no IPv6), then dump the data, the accounts and the list of file owners:

   ```sh
   pg_dump --data-only --no-owner --no-acl \
     -t 'public.*' -t auth.users -t auth.identities -t auth.mfa_factors -t storage.objects \
     -d "<DATABASE_URL>" | gzip > data.sql.gz
   ```

4. Delete the accounts you signed up for testing on the new environment. Embra refuses the import while `auth.users` has any row.
5. Import the file with [these steps](/en/huong-dan/chuyen-app-co-san/#import-your-postgres-data). Production needs approval from an Owner or Admin.
6. Sign in with an old account, open one of its files, and only then switch the domain.

Users sign in again once, with the same email and password. User IDs stay the same. Anyone who turned on TOTP keeps using the code in their authenticator app.

If the import fails halfway, Embra removes the accounts it just added, and you fix the file and import again. Keep the old Supabase project until the new app runs well.

## Common errors

| You see | Fix |
|---|---|
| `repo có Edge Functions trong supabase/functions` | Move the code into the app's server and delete `supabase/functions/` |
| `supabase/config.toml: … đang bật nhưng Embra chưa hỗ trợ` | Turn that setting off in `config.toml` |
| `supabase/config.toml dùng env() với secret chưa có trên environment` | Create the secret named in the message and build again |
| `auth.email.enable_confirmations đang bật nhưng chưa có [auth.email.smtp]` | Configure SMTP, or set `enable_confirmations = false` |
| Sign-in with Google or another provider fails | Open the **supabase** tile in **Kiến trúc** (Architecture) and click **"Logs"** next to Auth (or `embra logs --env <project>/<env> --service auth`). Usually the redirect URI doesn't match |
| Password reset mail never arrives | `[auth.email.smtp]` is not configured |
| Uploads fail with `AccessDenied` | The bucket is full. Check the **Bucket** tile in **Kiến trúc** (Architecture) |
| The app still shows the old project's data | Look for a `supabase.co` address left in the code, Secrets and `[build] env` |
| A migration is refused with [`MIGRATION_UNSUPPORTED`](/en/loi/#migration_unsupported) | Usually `CREATE PUBLICATION` (Embra already has `supabase_realtime`), `GRANT … TO PUBLIC` or an extension Embra doesn't have. Remove or change that statement |

Settings in `config.toml` that have no effect on Embra are listed in the build log; the build continues.

## See also

- [Move an existing app to Embra](/en/huong-dan/chuyen-app-co-san/)
- [Database and migrations](/en/huong-dan/database-va-migration/)
- [Secrets](/en/huong-dan/secret/)
