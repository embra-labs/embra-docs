---
title: Deploy from GitHub
description: Connect GitHub, create the app, build on push, approve production, read logs.
sidebar:
  order: 3
---

## Creating the app

1. Click **"Deploy từ GitHub"**. If you already have a project, click **"＋ Tạo mới"** (create) → **"Project từ GitHub"** (project from GitHub).
2. Click **"Kết nối GitHub ↗"** (connect GitHub) and install the Embra GitHub App on the account or organization that owns the repo. Embra only sees the repos you choose.
3. Pick the repo.
4. Set **Tên** (name): lowercase letters, digits and `-`, starting with a letter. For a monorepo or a non-default branch, open **"Nâng cao"** (advanced) and set **Branch** and **Thư mục gốc** (root directory).
5. Click **"Deploy"**. Embra creates the `production` environment, links the repo and branch you picked, and starts the build. You can follow it on the overview page.

![The Deploy từ GitHub dialog with the repo picked, the Tên field and the Nâng cao section](../../../../assets/screens/deploy-github-config.png)

Repo missing? Click **"Không thấy repo? Cập nhật quyền GitHub ↗"** (update GitHub permissions), then **"Tải lại"** (reload). Only people signed in with GitHub can link a repo, and only repos their GitHub account can read.

## Approving production

When the build finishes, Embra does not run the new version straight away. It makes a **plan** that summarizes what is about to change: the new image, secrets added/removed/changed, pending migrations. You review the plan, then approve.

![The plan bar "2 thay đổi chờ áp dụng" with the Xem và duyệt button](../../../../assets/screens/deploy-github-plan.png)

1. The plan bar shows "… thay đổi chờ áp dụng" (changes waiting) → click **"Xem và duyệt"** (review and approve).
2. Check the code, config and data changes.
3. Type the environment name → **"Duyệt và deploy"** (approve and deploy). If a migration may lose data, also type `CONFIRM_MIGRATION`.

| Rule | Detail |
|---|---|
| Who can approve | Owner and Admin only. Production waits for approval by default, even with no migration. Developers and AI agents cannot approve |
| Real person | A web session signed in within the last 12 hours; the CLI and tokens can't approve. See [Actions that need a real person](/en/workspace/phan-quyen/#actions-that-need-a-real-person) |
| Expiry | A pending plan expires after 24 hours |
| New build | Cancels the older plan, so you never approve a stale version by mistake |

Once approved, the app is at:

```
https://<app-name>-production-<workspace code>.onembra.com
```

## Building on push

- When you push to the linked branch, Embra builds that commit. Pushes to other branches and new tags don't build.
- If you push again while a build is running, the new build cancels the old one in the same environment.
- To rebuild the latest commit without pushing, click **"Deploy"** on the overview page. While a plan is waiting for approval the button reads **"Build lại"** (rebuild).
- Production waits for approval after each build, unless an owner turned on **Tự deploy khi chỉ đổi code** (an environment setting, for pushes and web sessions). The **Cho agent tự deploy code** switch only covers plans through a token, not pushes: [Let an agent deploy code on its own](/en/huong-dan/agent-tu-deploy/). Staging and previews deploy on their own, unless a migration changes data.
- To trigger a build from GitHub Actions with a token: [CI example](/en/cli/exit-code-va-json/#ci-example).

## Pull request previews

On plans with previews (see [pricing](https://embra.cloud/bang-gia/)), each PR into the production branch gets its own `pr<number>` environment.

| Item | Preview |
|---|---|
| URL | `pr<number>-<production address>` |
| Database | New and empty, no production data copied. Load sample data with `[preview] seed` |
| Secrets, bucket, domains | Not carried over from production |
| Auto delete | When the PR closes, or after 72 hours without a new push |
| PRs from forks | Ignored |

## Logs

- **Build log:** **"Xem build logs"** (view build logs) on the overview page. Look up error codes in [Error codes and fixes](/en/loi/).
- **App log:** the **"Logs"** section. Containers run on UTC; for Vietnam time set the secret `TZ` = `Asia/Ho_Chi_Minh`.
- Log and metrics retention depends on the plan (free and trial: 1 day).

## Rollback

Click **Rollback** (roll back) on the **Lịch sử & restore** (history & restore) rail of the environment page. The web always goes back exactly one version.

- No approval is needed, because a rollback only reruns code that was already approved.
- If a migration has run since that version, Embra refuses the rollback.

Details: [Rollback and restoring backups](/en/huong-dan/rollback-va-khoi-phuc/). Urgent help: hello@embra.cloud.
