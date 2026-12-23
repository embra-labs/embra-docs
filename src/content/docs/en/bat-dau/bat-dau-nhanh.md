---
title: Quick start
description: Step-by-step guide for newcomers - deploy the Astro + NestJS sample app with Postgres from GitHub, add a migration, approve the plan and roll back.
sidebar:
  order: 2
---

This guide uses the sample repo [embra-labs/sample-astro-nest](https://github.com/embra-labs/sample-astro-nest) (Astro + React, NestJS, Prisma, Postgres). You fork it, deploy it, add a migration, then try a rollback. At the end the app runs at `https://<app-name>-production-<code>.onembra.com` with its own Postgres.

The console is in Vietnamese; button names are quoted as they appear, with a translation in brackets.

You need:

- A GitHub account created at least 30 days ago.
- A machine with `git`, to edit the repo in steps 6 and 7. Embra builds the app, so you do not need Node.

If you use your own repo, follow [Prepare your app](/en/huong-dan/chuan-bi-app/) instead of step 2. The other steps are the same.

## 1. Sign in

1. Open the [console](https://console.embra.cloud/) and click **"Đăng nhập bằng GitHub"** (sign in with GitHub).

Embra creates a 14-day trial workspace (1 project, 1 environment, 1 Postgres). The banner **"Dùng thử tới DD/MM · sau đó tính theo usage"** (trial until DD/MM, then usage pricing) shows at the top.

If you see **"Chưa vào được Embra"** (cannot enter Embra yet): your GitHub account is under 30 days old, or today's trial slots are used up. See [Account, trial and payment](/en/huong-dan/tai-khoan-va-goi/#signing-in).

## 2. Fork the sample repo

1. Open https://github.com/embra-labs/sample-astro-nest and click **Fork**.
2. Clone your fork: `git clone https://github.com/<github-name>/sample-astro-nest.git`.

You need a fork because Embra builds from a repo in your GitHub account, and you push a commit to it in step 6.

In the repo, `embra.toml` declares port 3000, health check `/healthz`, the `migrations` directory and `database = true`. The last line makes Embra create a Postgres for the environment. The `migrations/` directory has two files, `0001_init.sql` (the `notes` table) and `0002_notes_pinned.sql` (the `notes.pinned` column). Embra runs both on the first deploy.

## 3. First deploy

1. Click **"＋ Tạo mới"** (create) → **"Deploy từ GitHub"**.
2. Click **"Kết nối GitHub ↗"** (connect GitHub), install the Embra GitHub App on your account and select the repo you just forked.
3. Back in the console, pick the repo → **"Tiếp tục"** (continue).
4. Enter **Tên app** (app name): lowercase letters, digits and `-`, starting with a letter. Leave **Git branch** and **Thư mục gốc** (root directory) as they are, under **"Cấu hình nâng cao"** (advanced config).
5. Click **"Tạo và deploy"** (create and deploy).

Embra creates the `production` environment and Postgres, then builds. The overview page shows build progress. When the build ends, a bar **"… thay đổi chờ áp dụng"** (changes waiting to apply) appears: nothing is on production yet, Embra is waiting for you to approve.

![Plan bar waiting for approval with the Xem và duyệt button](../../../../assets/screens/deploy-github-plan.png)

- Repo not listed: click **"Không thấy repo? Cập nhật quyền GitHub"** (can't see your repo? update GitHub permissions), select the repo, then **"Tải lại"** (reload).
- Build failed: click **"Xem build logs"** (view build logs) and look up the code in [Error codes and fixes](/en/loi/).

## 4. Approve the first release

Production waits for an Owner or Admin to approve by default, and the first release always needs approval. The approver sees what Embra is about to do to the app and the database.

1. Click **"Xem và duyệt"** (review and approve).
2. Read the changes. The **Migration** section lists `0001_init.sql` and `0002_notes_pinned.sql`.
3. Type the environment name (`production`) → **"Duyệt và deploy"** (approve and deploy).

The state goes through **"Đang chạy migration"** (running migration), **"Đang khởi động"** (starting), **"Đang chuyển traffic"** (switching traffic), **"Đã nhận traffic, đang theo dõi"** (receiving traffic, observing), then **"Deploy thành công"** (deploy succeeded).

If you see `HEALTHCHECK_FAILED`: the app started but `/healthz` does not return 200. In the sample repo `/healthz` touches the database, so it also fails when Postgres is not attached correctly. See [Health check](/en/huong-dan/chuan-bi-app/#health-check).

## 5. Open the app

1. Open `https://<app-name>-production-<code>.onembra.com` (the link is on the overview page).

The sample's home page reads the environment's Postgres directly. The **Migration** section lists `0001_init.sql` and `0002_notes_pinned.sql`; each file shows the objects it creates (table, column, index) with a green dot when the object exists in the database. The **Table** section shows the row count of each table.

Try writing data: type some text in the **"Viết một note…"** (write a note) box and click **Thêm** (add). The `notes` row count in the **Table** section goes up (the page refreshes every 10 seconds). The data lives in your Postgres, not in the container, so it survives every deploy.

## 6. Change the schema: add a migration

The repo has `demo/0003_notes_pinned_index.sql`, which creates an index on the `notes` table. Embra only reads the `migrations/` directory (set in `embra.toml`), so this file has not run. Move it into `migrations/`:

```sh
git mv demo/0003_notes_pinned_index.sql migrations/
git commit -m "Index pinned notes (migration 0003)"
git push
```

Wait for the build, then click **"Xem và duyệt"**. The **Migration** section now includes `0003_notes_pinned_index.sql`. `CREATE INDEX` blocks writes to `notes` while the index is built, so the gate puts this file in class C and the plan says "lớp nặng nhất C" (heaviest class C). Embra first rehearses the migration on a copy of your data (the **Chạy thử / thời gian khoá bảng** line, rehearsal / table lock time). Embra has not measured the lock time on production, so on a large table you have to estimate for yourself how long writes are blocked.

Type `production` → **"Duyệt và deploy"**.

The state goes through **"Đang chạy migration"**, then **"Deploy thành công"**. The app page shows three migrations, and when you open `0003` the index `notes_pinned_created_at_idx` has a green dot. The notes you added in step 5 are still there.

If you see:

- The plan does not show the new migration: the file is not in `migrations/`, or its name does not match `NNNN_name.sql`. See [Databases and migrations](/en/huong-dan/database-va-migration/#writing-migrations).
- Rehearsal failed ([`MIGRATION_REHEARSAL_FAILED`](/en/loi/#migration_rehearsal_failed)): fix the SQL and push again. Production was not touched.
- **"Cần xác minh dữ liệu"** (data needs checking): Embra does not know whether the migration finished, so it stopped. Do not edit files or run SQL by hand. See [`MIGRATION_UNKNOWN`](/en/loi/#migration_unknown).

Full flow: [Running migrations safely](/en/huong-dan/migration-an-toan/).

## 7. Roll back

Rollback re-runs the code of the release just before the current one and does not rewind the database. That is why Embra refuses when a migration ran after the target release ([`ROLLBACK_INCOMPATIBLE`](/en/loi/#rollback_incompatible)): the old code may not work on the new schema. In this step you use a code-only change with no migration, so rolling back to the step 6 release works.

1. In `web/src/pages/index.astro`, change the text inside the `<h1>` tag, then commit and push.
2. Wait for the build, click **"Xem và duyệt"** → type `production` → **"Duyệt và deploy"**. Reload the app: new title.
3. In the **"Lịch sử & khôi phục"** (history and recovery) strip on the environment page, click **"Quay về bản trước"** (go back to the previous version).
4. Type `production` and click **"Quay về bản trước"** in the dialog.

![History and recovery strip with the Quay về bản trước button](../../../../assets/screens/rollback-rail.png)

The state shows **"Đã quay về"** (rolled back), the old title is back, and the three migrations and your notes are still there. Rollback needs no approval because that release was approved and ran before.

If you see:

- **"Quay về bản trước"** is disabled: the environment needs at least 2 successful deploys and no other operation running.
- Embra refuses with `ROLLBACK_INCOMPATIBLE`: it does not happen here because the change is code-only. It would happen if you rolled back to a release from before step 6 (from `0003` back to the release with only `0001` and `0002`). Fix it with a new commit, see [`ROLLBACK_INCOMPATIBLE`](/en/loi/#rollback_incompatible).
- A second click does not go back further; it brings back the release you just left. See [Rolling back a second time](/en/huong-dan/rollback-va-khoi-phuc/#rolling-back-a-second-time).

## 8. After the 14-day trial

If you have topped up at least once, the workspace keeps running when the trial ends and switches to usage pricing; data stays. If you never topped up, the app is paused, nothing is billed, and data is kept for 30 days, then deleted: [You never topped up](/en/huong-dan/tai-khoan-va-goi/#you-never-topped-up). The Owner tops up by VietQR: [Topping up with VietQR](/en/huong-dan/tai-khoan-va-goi/#topping-up-with-vietqr). To avoid charges, delete the workspace before the trial ends.

## Using the CLI?

Same flow with the CLI: [install](/en/cli/cai-dat/), then:

```sh
embra login
embra up
```

Run `embra up` in the app directory. Rehearse migrations from your machine with `embra plan`. Roll back staging with `embra rollback`; rolling back production is done on the web. Commands and exit codes: [CLI commands](/en/cli/lenh/).

## If something goes wrong

| You see | Do this |
|---|---|
| Build failed | Click **"Xem build logs"** on the overview page, look up the code in [Error codes and fixes](/en/loi/) |
| App does not come up (`HEALTHCHECK_FAILED`) | Check the port and health check path. See [Health check](/en/huong-dan/chuan-bi-app/#health-check) |
| The overview shows **"Đội Embra cần kiểm tra trước khi bạn deploy tiếp"** (the Embra team needs to check before you deploy again), **"Cần xác minh dữ liệu"** (data needs checking) or **"Cần đội Embra hỗ trợ"** (needs the Embra team) | An action ended with an unknown outcome; Embra stops instead of retrying. Email hello@embra.cloud, see [When Embra stops for a check](/en/loi/#recovery_required) |

## Next

- Config of the sample repo: [NestJS](/en/framework/nestjs/), [Monorepo](/en/huong-dan/monorepo/)
- [Custom domains](/en/huong-dan/domain-rieng/), [Secrets](/en/huong-dan/secret/), [Store files (S3 bucket)](/en/huong-dan/luu-file/)
- [Members and permissions](/en/workspace/phan-quyen/)
- [Expand/contract](/en/huong-dan/expand-contract/): change the schema without breaking the running release
