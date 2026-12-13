---
title: Let an agent deploy code on its own
description: The owner turns on Cho agent tự deploy code so production plans from a token or OAuth app go live when only code changed, from the tracked git branch. Conditions, wait reasons, email, examples.
sidebar:
  order: 11
---

A production plan created through a token waits for your approval by default. An owner can turn this on per production environment so an agent deploys code that meets the conditions, without waiting.

The switch is under **Cài đặt › Duyệt deploy** (Settings › Deploy approval), in the **Agent** card, the **Cho agent tự deploy code** (let agents deploy code) box. Only an owner can turn it on, only on the web, only on a production environment. It is off by default on every environment.

Next to it sits the older switch **Tự deploy khi chỉ đổi code**. They are independent: turning one on does not turn on the other:

| Switch | Applies to plans from |
|---|---|
| **Tự deploy khi chỉ đổi code** | A web session and a git push to the tracked branch. A plan through a token always waits |
| **Cho agent tự deploy code** | A CLI token, a machine token and an OAuth app (with the **Tự deploy lên production** scope) |

## Conditions

A plan through a token runs by itself only when **all** of these hold. If one fails, the plan waits for approval as usual:

| # | Condition |
|---|---|
| 1 | The environment is production and **Cho agent tự deploy code** is on |
| 2 | The environment already has a release running. The first deploy always waits |
| 3 | No new migration, meaning no schema change. A plan with a migration goes through rehearsal, then waits |
| 4 | Only the image changed. A changed port, health check, size, env var, secret or process makes it wait |
| 5 | The plan comes from a git build of the head commit of the branch the environment tracks, built by Embra. A directory upload (`embra up`) doesn't count; neither does a commit picked by hand |
| 6 | The token isn't expired or revoked, and its creator is still in the workspace with a role that may deploy (Owner, Admin, Developer) |
| 7 | Fewer than 6 auto-deploys through tokens on this environment in the last 60 minutes |
| 8 | OAuth app: the granter ticked **Tự deploy lên production** (`embra:deploy:auto`) when connecting. An app connected before this scope existed doesn't have it |

## When a condition fails

The plan isn't rejected. It waits for approval, and the plan page shows the reason:

| Reason shown on the console | Code | Meaning | What to do |
|---|---|---|---|
| AI agent đề xuất (proposed by agent) | `proposed_by_agent` | The plan came from an `agent` token (`embra login --agent`, `embra mcp`) or a connected app with a write scope | Approve on the web |
| Đề xuất qua token (proposed via token) | `proposed_by_token` | The plan came from an `embra login` token of an Owner, Admin or Developer | Approve on the web |
| Token máy (machine token) | `machine_token` | The plan came from a machine token that carries a person's role (not `agent`) | Approve on the web |
| Chưa bật tự deploy (auto-deploy off) | `token_auto_deploy_off` | The owner hasn't turned the switch on | Approve, or the owner turns the switch on |
| Không build từ git (not a git build) | `token_not_git_build` | Not a build of the head commit of the tracked branch (directory upload, hand-picked commit, environment re-pointed mid-build) | Push to the tracked branch and build again, or approve |
| Quá 6 lần/giờ (over 6 per hour) | `token_auto_deploy_rate` | 6 auto-deploys already on this environment in 60 minutes | Wait for the oldest one to leave the 60-minute window, or approve |
| App thiếu quyền auto (app lacks auto-deploy) | `oauth_scope_missing_auto` | The app wasn't granted **Tự deploy lên production** | Connect the app again and tick that scope, or approve |
| Deploy đầu tiên (first deploy) | `first_deploy` | The environment has no release running | Approve on the web |
| Manifest đổi (manifest changed) | `manifest_changed` | Something other than the image changed | Review the change, then approve |

## When a plan runs by itself

- Every owner gets an **email** right away: project, environment, commit (7 characters), a GitHub link comparing it with the release that ran before, the token or app that proposed it, the time, and a **Mở environment** (open environment) button. It is a security email and can't be turned off.
- The operation records "Tự deploy qua token hoặc ứng dụng đã kết nối" (auto-deployed through a token or connected app), and the deploy list shows **Tự deploy · qua `<name>`** (auto-deployed via). Every time the switch changes, **Hoạt động** (Activity) gets a line.
- If the release is bad, roll back with one click on the console: [Rollback](/en/huong-dan/rollback-va-khoi-phuc/).
- An agent can't approve its own plan, create a token or turn the switch on. An `agent` token and a connected app get `FORBIDDEN_SCOPE` (role not enough, no link); only an Owner's or Admin's `embra login` token gets `HUMAN_REQUIRED` with a console link.

:::caution[Auto-deploy doesn't check what the code does]
New code can still delete or leak data, because the app has read and write access to its own database (the runtime role has SELECT, INSERT, UPDATE, DELETE). Migrations always wait for you, but a `DELETE` in app code doesn't. The safety net is the email, a code rollback and [restoring the database](/en/huong-dan/rollback-va-khoi-phuc/) to an earlier point, not an approval step.
:::

## Examples

Illustrative examples, not real cases. Project `shop`, environment `shop/production` already has a release running, tracked branch `main`.

| Date | What happens | Result |
|---|---|---|
| 14/12/2026 09:10 | Switch off. An agent (`agent` token) runs `embra build` for the latest commit on `main`, which only edits one `.ts` file | The plan waits. Reasons: **Chưa bật tự deploy** and **AI agent đề xuất**. The owner approves on the web |
| 14/12/2026 14:00 | The owner turns on **Cho agent tự deploy code**. At 14:20 the agent builds the latest commit on `main`, again code only | The plan runs at once. The owner gets the email "Agent vừa tự deploy `3f9a1c2` lên shop (production)" (the agent just auto-deployed) with a commit comparison link |
| 14/12/2026 14:50 | The agent adds `migrations/0007_orders_index.sql` and builds | The plan has a migration: rehearsal on a copy of the data, then it waits for approval like any migration |
| 14/12/2026 15:10 | The agent runs `embra up --prod` from a local directory, code not committed | The plan waits, reason **Không build từ git**: the code came from a folder on a machine, not a commit the owner can review on GitHub |
| 14/12/2026 16:05 | The agent has auto-deployed 6 times between 15:20 and 16:00, one small commit each. The 7th | The plan waits, reason **Quá 6 lần/giờ**. When the 15:20 auto-deploy leaves the 60-minute window (after 16:20), the next one can run by itself again |
| 14/12/2026 16:10 | The agent (`agent` token) runs `embra approve` on its own plan, then `embra token create`, then calls the API to turn the switch on | All three are refused with `FORBIDDEN_SCOPE`, no link (an `agent` token lacks the role). The same commands with an Owner's `embra login` token get `HUMAN_REQUIRED` with a console link. An OAuth app gets `FORBIDDEN_SCOPE` |

<details>
<summary>Edge cases</summary>

- **A GitHub push doesn't go through a token.** When an agent pushes to `main`, the plan follows the **Tự deploy khi chỉ đổi code** switch, not **Cho agent tự deploy code**. With the old switch off the plan waits; with it on, the plan runs if only code changed.
- **Machine tokens that carry a person's role.** With **Cho agent tự deploy code** on, such a machine token (not `ci`: a `ci` token can't build or create plans) qualifies too: one that builds the head of the tracked branch reaches production even when **Tự deploy khi chỉ đổi code** is off.
- **Hand-picked commit.** A build of a commit the caller named isn't counted as a build of the tracked branch, because that commit may sit outside the branch (a fork, for example). The plan waits.
- **Token revoked or expired mid-build.** A build outlives the request that started it, so Embra checks the token and its creator's role again when it creates the plan. A revoked or expired token, or a creator who was demoted below Developer or removed, makes the plan wait.
- **Tracked branch changed mid-build.** If the environment is re-pointed to another branch or repo while the build runs, the plan waits.
- **Counting 6.** Per environment, sliding 60-minute window, across every token and app of that environment.
- **Turning the switch off.** Every later plan through a token waits again. A plan that already ran isn't pulled back.

</details>
