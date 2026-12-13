---
title: Staging, production and approval
description: What an environment is, what a deploy plan is, when a deploy waits for approval, who approves and how to approve in the console.
sidebar:
  order: 9
---

## What an environment is

Each project has one or more **environments**. Each environment is a separate running copy of the app with its own Postgres, secrets, bucket and URL. Because they are separate, secrets on production are **not** on staging, and the other way round: after you create staging, set its secrets again.

| Kind | How it is created | Deploys |
|---|---|---|
| `production` | Created with the app when you deploy from GitHub | **Always wait for an Owner or Admin to approve** |
| `staging` | Created by hand | Go out on their own, unless a migration changes or deletes data |
| Preview `pr<number>` | Created per pull request, on plans with previews | Like staging. See [Pull request previews](/en/huong-dan/deploy-tu-github/#pull-request-previews) |

Default URL of each environment:

```
https://<tên-project>-<tên-environment>-<6 ký tự cuối mã workspace>.onembra.com
```

That is `<project-name>-<environment-name>-<last 6 characters of the workspace id>`.

## How staging differs from production

| | Production | Staging |
|---|---|---|
| Approval | Every plan, even without migrations | Only when a migration changes or deletes data |
| Postgres | Its own | Its own, production data is **not** copied |
| Secrets, bucket, domains | Its own | Its own, set them again for staging |
| RAM, CPU | App size within the workspace RAM ceiling | App size as production |
| Price | No database fee | No database fee (unless it has a verified custom domain). RAM, disk and egress are still billed by usage. See [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/#how-invoices-are-computed) |

## Creating staging

1. Open the project → **"Tạo mới"** (create) → **"Environment mới"** (new environment).
2. Enter **Tên environment** (environment name), for example `staging` (lowercase letters, digits, `-`).
3. Under **Loại environment** (environment type), pick `staging` → **"Xác nhận tạo environment"** (confirm).

   ![The Tạo environment dialog with Loại environment set to staging](../../../../assets/screens/staging-create.png)

4. Open the new environment's **Cài đặt → Source code** (settings, source code) and pick the **Repository**. Under **"Nâng cao"** (advanced), enter a **Branch** (for example `develop`) → **"Kết nối repo"** (connect repo).
5. Open **Cài đặt → Secrets** and set the secrets for staging. See [Secrets](/en/huong-dan/secret/).

From then on, every push to that branch builds and deploys staging.

## What a deploy plan is

When a build finishes, Embra makes a **plan**, a summary of everything that will change on deploy. The approver reads exactly this plan before deciding, so what you approve is what runs.

```
push → build → plan → (diễn tập migration) → chờ duyệt? → deploy
```

(push, build, plan, migration rehearsal, wait for approval?, deploy)

| Part of the plan | Contents |
|---|---|
| **Code mới (image)** (new code) | The old and the new image |
| **Secret** | Added, removed or re-versioned. Values are never shown |
| **Environment variables** | Added, removed or changed. See [Environment variables](/en/huong-dan/bien-moi-truong/) |
| **Migration** | Files waiting to run, the rehearsal result on a copy of the data, schema changes and **Dữ liệu có thể mất** (data that may be lost) |

A plan with migrations is **rehearsed on a copy of the data** before it reaches the approver. If the rehearsal fails, the plan stops with [`MIGRATION_REHEARSAL_FAILED`](/en/loi/#migration_rehearsal_failed) and the real database is untouched. Fix the migration and push again.

## When a deploy waits for approval

| Case | Production | Staging, preview |
|---|---|---|
| No migrations | Waits | Goes out |
| Safe migrations, long table locks, or statements outside a transaction | Waits | Goes out |
| Migration changes or deletes data | Waits | Waits |
| Rehearsal estimates rows will be lost | Waits, and you also type `CONFIRM_MIGRATION` | Waits, and you also type `CONFIRM_MIGRATION` |
| Unsupported migration | Refused, see [`MIGRATION_UNSUPPORTED`](/en/loi/#migration_unsupported) | Refused |

- Which migration falls in which group: see [How Embra checks migrations](/en/huong-dan/database-va-migration/#how-embra-checks-migrations).
- A plan waiting for approval has the code [`APPROVAL_REQUIRED`](/en/loi/#approval_required), or [`MIGRATION_DATA_LOSS`](/en/loi/#migration_data_loss) when the rehearsal shows data will be lost.

## Who can approve

- **Only Owners and Admins** can approve. Developers, Viewers and AI agents can't, but Developers and agents can still **create** plans for an Owner or Admin to review.
- The approver must be a **real person**, meaning a web session signed in within the last 12 hours. After 12 hours, sign in again and then approve ([`REAUTH_REQUIRED`](/en/loi/#reauth_required)).
- No token can ever approve ([`HUMAN_REQUIRED`](/en/loi/#human_required)): machine tokens (CI, agent), `embra login` tokens and connected apps. `embra approve` only prints the console link. An agent stops at creating the plan, and that plan waits, with the reason **AI agent đề xuất** (proposed by agent: an `agent` token or a connected app), **Đề xuất qua token** (an `embra login` token) or **Token máy** (machine token).
- The exception an owner turns on: a plan through a token runs by itself when it only changes code, comes from the tracked git branch, has no migration and isn't over 6 an hour. See [Let an agent deploy code on its own](/en/workspace/phan-quyen/#let-an-agent-deploy-code-on-its-own).

Details: [Members and permissions](/en/workspace/phan-quyen/).

## Approving in the console

1. Open the environment's **Tổng quan** (overview). The plan bar shows **"… thay đổi chờ áp dụng"** (changes waiting), or the **"Chờ bạn duyệt"** (waiting for your approval) section → click **"Xem và duyệt"** (review and approve).
2. Read **Tác động** (impact: code, secrets, environment variables) and **Migration** (rehearsal result, **Thay đổi schema** (schema changes), **Dữ liệu có thể mất** (data that may be lost)).
3. Check **Hạn duyệt** (approval deadline) under **Quyết định của bạn** (your decision).
4. Production only: type the environment name in the **"Gõ {environment} để xác nhận"** box (type the name to confirm; `{environment}` is the environment name).
5. Data-loss warning: type `CONFIRM_MIGRATION` in the **"Gõ CONFIRM_MIGRATION để xác nhận rủi ro dữ liệu"** box.
6. Click **"Duyệt và deploy"** (approve and deploy), or **"Từ chối"** (reject).

A Developer who opens this page can still read the plan, but the approval area only shows **"Chỉ owner hoặc admin thực hiện được"** (only an owner or admin can do this). In that case, send the page link to an Owner or Admin so they can approve.

:::caution[A migration that drops data can't be undone on its own]
After you approve and the migration has run, you can't restore the database to a point before that migration. If you need to keep the data, export it before approving. See [`MIGRATION_DATA_LOSS`](/en/loi/#migration_data_loss).
:::

## After approving, rejecting or expiry

| Outcome | What happens |
|---|---|
| **Approved** | The deploy is queued: migrations (if any), then the new version runs next to the old one until it passes the health check. See [Health check](/en/huong-dan/chuan-bi-app/#health-check) |
| **Rejected** | The plan is cancelled and nothing is applied, so the running app keeps running as before. To deploy anyway, fix the code and push again for a new plan |
| **Expired** | The plan is cancelled ([`APPROVAL_EXPIRED`](/en/loi/#approval_expired)). Click **"Build lại"** (rebuild) for a new plan |
| **A newer build** | Older plans created by a build are cancelled, so you don't approve a stale version by mistake. Approve the new plan |
| **The environment changed while waiting** | The plan is cancelled ([`GENERATION_CONFLICT`](/en/loi/#generation_conflict)), for example after a rollback |

| Plan | Approval deadline |
|---|---|
| **Production plan** | Expires **24 hours** after it was made |
| **Plan with migrations** (staging included) | Depends on the rehearsal result, valid for **24 hours**. After that it can't be approved; rebuild to rehearse again |

Rolling back code needs no approval. See [Rollback](/en/huong-dan/deploy-tu-github/#rollback).

## See also

- [Deploy from GitHub](/en/huong-dan/deploy-tu-github/)
- [Database and migrations](/en/huong-dan/database-va-migration/)
- [Members and permissions](/en/workspace/phan-quyen/)
- [Error codes](/en/loi/)
