---
title: Members and permissions
description: Workspace roles, what each channel (web, CLI, machine token, OAuth app) can do, production is web only, the switch for agent auto-deploy, tokens and invites.
sidebar:
  order: 1
---

Every person in a workspace has a **role**. Besides people there are **tokens** for the CLI, AI agents and CI, and **apps connected through OAuth** (Claude.ai…). Roles, invites and the activity history are on **every plan**.

Three principles:

- **By default, production needs an Owner or Admin to approve.** An owner can let an environment deploy by itself when only code changes: see [Let an agent deploy code on its own](#let-an-agent-deploy-code-on-its-own).
- **Anything that can't be undone is done on the web console only.** CLI tokens, machine tokens and connected apps can't do it, even with owner scope.
- **Every token expires, and no token is ever stronger than the person who created it.**

## Roles

| Role | For | Summary |
|---|---|---|
| **Owner** | The business owner | Everything, including choosing a plan, paying and deleting the workspace. A workspace always has at least one owner |
| **Admin** | The customer's technical lead | Approves production, manages members, deletes environments, exports. Doesn't pay, can't delete the workspace |
| **Developer** (`dev`) | Developers, agencies | Builds, deploys staging, creates production plans for approval, manages secrets, domains, databases. Can't approve production |
| **Viewer** | People who need to follow along | Only sees status, activity, logs and metrics. Can't see secrets or the database URL |

| Machine token | Used by | Summary |
|---|---|---|
| **Agent** (`agent`) | AI agents through `embra mcp` | Reads, builds, deploys staging, creates production plans. **Never** approves, deletes, exports or reads the database URL |
| **CI** (`ci`) | CI pipelines | Reads and rehearses migrations. Doesn't build or deploy |

In the CLI and the API, the Developer role is called `dev`.

## Permission matrix

✓ = allowed. **Channel** column: empty = any channel, by role; *Web only* = only on the console, signed in within 12 hours; *Production: web only* = tokens can still do it on staging and preview, not on production. See [Actions that need a real person](#actions-that-need-a-real-person).

<div class="matrix">

| Action | Owner | Admin | Dev | Viewer | Agent | CI | Channel |
|---|:-:|:-:|:-:|:-:|:-:|:-:|---|
| See workspace, projects, environments, operations, activity | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| See logs and metrics | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| See secret **names** (values are never shown) | ✓ | ✓ | ✓ | | ✓ | | |
| Set, revoke secrets | ✓ | ✓ | ✓ | | | | Production: web only |
| See the database URL (includes the password) | ✓ | ✓ | ✓ | | | | Production: web only |
| Create projects, environments, databases, buckets | ✓ | ✓ | ✓ | | | | Billed staging: Owner only, web only |
| Connect or change an environment's GitHub repo | ✓ | ✓ | ✓ | | | | Production: web only |
| Build, upload a directory (`embra up`) | ✓ | ✓ | ✓ | | ✓ | | |
| Rehearse migrations | ✓ | ✓ | ✓ | | ✓ | ✓ | |
| Create a deploy plan | ✓ | ✓ | ✓ | | ✓ | | |
| **Approve a production deploy** | ✓ | ✓ | | | | | Web only |
| **Approve switching to a restored database** | ✓ | ✓ | | | | | Web only |
| Propose a point-in-time restore | ✓ | ✓ | ✓ | | | | |
| Verify backups | ✓ | ✓ | ✓ | | ✓ | | |
| Cancel an operation that hasn't started | ✓ | ✓ | ✓ | | | | |
| Roll code back to an earlier release | ✓ | ✓ | ✓ | | | | Production: web only |
| Roll back onto an earlier database | ✓ | ✓ | | | | | Web only |
| Pause, resume an environment | ✓ | ✓ | ✓ | | | | Production: web only |
| Add, verify, remove domains | ✓ | ✓ | ✓ | | | | Production: web only |
| Import data from a dump file | ✓ | ✓ | ✓ | | | | Production: web only |
| Delete a staging or preview environment | ✓ | ✓ | | | | | |
| **Delete a production environment** | ✓ | ✓ | | | | | Web only |
| **Export app and data** | ✓ | ✓ | | | | | Web only |
| **Delete the workspace** | ✓ | | | | | | Web only |
| See billing | ✓ | ✓ | | | | | |
| **Choose a plan, pay** | ✓ | | | | | | Web only |
| See members and invites | ✓ | ✓ | | | | | |
| **Invite, change roles, remove members** | ✓ | ✓ ¹ | | | | | Web only |
| **Create tokens** | ✓ | ✓ | ✓ ² | | | | Not yet: [see Tokens](#tokens) |
| See, revoke tokens | ✓ all | ✓ ³ | own | | | | |
| **Approve a CLI login** (`embra login`) | ✓ | ✓ | ✓ | ✓ ⁴ | | | Web only |
| **Connect, revoke apps** (OAuth) | ✓ all | ✓ all | own | own ⁵ | | | Web only |
| **Turn on auto-deploy for a production environment** (either switch) | ✓ | | | | | | Web only |

</div>

1. An admin only invites or assigns Developer and Viewer. An admin can change the role of, or remove, Developers, Viewers and other admins, but can never touch an owner.
2. Nobody can create a token stronger than their own role. A developer can create `dev`, `viewer`, `agent` and `ci` tokens.
3. An admin sees and revokes every token except an owner's.
4. A viewer who approves `embra login` gets a viewer token. Viewers can't hand out agent tokens.
5. A viewer can only grant an app the **Đọc** (Read) scope.

## Production always needs approval

| Action | Rule |
|---|---|
| Production deploy | **By default every plan waits for an Owner or Admin to approve, even with no migration.** A pending plan expires (24 hours by default); after that, create a new plan. The exception an owner can turn on: [Let an agent deploy code on its own](#let-an-agent-deploy-code-on-its-own) |
| Staging, preview deploy | Runs straight away, unless a migration is classified as needing a person to look: then the plan waits for approval too |
| A plan created through a token (CLI, machine token, connected app) | **Always waits for approval**, with the reason **AI agent đề xuất** (proposed by agent; an `agent` token or a connected app with a write scope), **Đề xuất qua token** (proposed via token; an `embra login` token) or **Token máy** (machine token). It only goes straight through when an owner turned on the agent auto-deploy switch and the plan meets the conditions |
| Developers, AI agents | Can **create** a production plan, never **approve** one |
| Point-in-time restore | Two steps: a developer or above proposes → Embra restores into a new database → an Owner or Admin reviews and approves before the switch |
| Code rollback | **No approval needed**, because it only reruns code that was already approved and run in that environment. On production, web only. Embra refuses an unsafe rollback (migrations moved on, a secret was revoked) |
| Rollback to an earlier database (after a restore) | Loses data written since the switch, so only Owners and Admins can do it |

## Actions that need a real person

Actions marked **Web only** or **Production: web only** are only accepted when you are signed in on the console with GitHub or Google **within the last 12 hours**. A web session lasts 7 days, but once the sign-in is older than 12 hours, Embra asks you to sign in again first ([`REAUTH_REQUIRED`](/en/loi/#reauth_required)).

Four channels reach Embra, and what each can do:

| Action | Web console | CLI `embra login` | Machine token | OAuth app |
|---|:-:|:-:|:-:|:-:|
| See status, logs, metrics | ✓ | ✓ | ✓ | ✓ (**Đọc**, Read) |
| Build, deploy `dev`, staging, preview | ✓ | ✓ | ✓ (`agent`) | Build from the connected repo (**Build**); no directory upload |
| Create a production plan (waits for approval) | ✓ | ✓ | ✓ (`agent`) | ✓ (**Deploy**) |
| **Approve** a production plan | ✓ Owner, Admin | | | |
| A production plan that runs without approval | ✓ if **Tự deploy khi chỉ đổi code** (deploy when only code changes) is on | Only when an owner turned on **Cho agent tự deploy code** | Only when an owner turned on **Cho agent tự deploy code** | Also needs the **Tự deploy lên production** scope |
| Change production directly: secrets, domains, pause, rollback, data import, change repo, delete environment, database URL | ✓ by role | | | |
| Export, delete the workspace, create tokens, choose a plan, buy | ✓ by role | | | |
| Turn on either auto-deploy switch | ✓ Owner | | | |
| Connect, revoke apps | ✓ | | | |

An empty cell means refused. Staging, preview and forks can still be managed with tokens, by role.

- **The `embra login` token is yours, but any process on your machine can read it**, an AI agent included. So since 09/12/2026 Embra blocks it for everything in the table above, like a machine token. An Owner or Admin who runs a blocked action with this token gets [`HUMAN_REQUIRED`](/en/loi/#human_required), and the CLI prints a line `làm trên web console: <URL>` (do it on the web console). See [An agent running the CLI in your terminal](/en/huong-dan/ai-agent/#an-agent-running-the-cli-in-your-terminal). A Developer gets `FORBIDDEN_SCOPE` instead, because the role isn't enough.
- **Machine tokens**: the `embra login --agent` token (`agent` scope), tokens from `embra token create` and the initial setup token. Customers can't create `ci`-style machine tokens themselves yet (see [Tokens](#tokens)). A machine token leaked in a file or a CI log still can't approve, delete production or export data.
- **OAuth apps** can only call a fixed list of operations (read, build, plan, rehearsal, fork). Anything outside the list is refused: [Connect Claude.ai, Claude Code, Cursor… through remote MCP](/en/huong-dan/ket-noi-app/).

## Let an agent deploy code on its own

A production plan created through a token waits for your approval by default. An owner can turn this on per production environment so an agent deploys code that meets the conditions, without waiting.

The switch is under **Cài đặt › Duyệt deploy** (Settings › Deploy approval), in the **Agent** card, the **Cho agent tự deploy code** (let agents deploy code) box. Only an owner can turn it on, only on the web, only on a production environment. It is off by default on every environment.

Next to it sits the older switch **Tự deploy khi chỉ đổi code**. They are independent: turning one on does not turn on the other:

| Switch | Applies to plans from |
|---|---|
| **Tự deploy khi chỉ đổi code** | A web session and a git push to the tracked branch. A plan through a token always waits |
| **Cho agent tự deploy code** | A CLI token, a machine token and an OAuth app (with the **Tự deploy lên production** scope) |

### Conditions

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

### When a condition fails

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

### When a plan runs by itself

- Every owner gets an **email** right away: project, environment, commit (7 characters), a GitHub link comparing it with the release that ran before, the token or app that proposed it, the time, and a **Mở environment** (open environment) button. It is a security email and can't be turned off.
- The operation records "Tự deploy qua token hoặc ứng dụng đã kết nối" (auto-deployed through a token or connected app), and the deploy list shows **Tự deploy · qua `<name>`** (auto-deployed via). Every time the switch changes, **Hoạt động** (Activity) gets a line.
- If the release is bad, roll back with one click on the console: [Rollback](/en/huong-dan/rollback-va-khoi-phuc/).
- An agent can't approve its own plan, create a token or turn the switch on. An `agent` token and a connected app get `FORBIDDEN_SCOPE` (role not enough, no link); only an Owner's or Admin's `embra login` token gets `HUMAN_REQUIRED` with a console link.

:::caution[Auto-deploy doesn't check what the code does]
New code can still delete or leak data, because the app has read and write access to its own database (the runtime role has SELECT, INSERT, UPDATE, DELETE). Migrations always wait for you, but a `DELETE` in app code doesn't. The safety net is the email, a code rollback and [restoring the database](/en/huong-dan/rollback-va-khoi-phuc/) to an earlier point, not an approval step.
:::

### Examples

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

## Tokens

| How it's made | Kind | Role | Lifetime |
|---|---|---|---|
| `embra login` | Person token | Your role | 30 days by default |
| `embra login --agent` | Machine token | `agent`, for `embra mcp` | 7 days by default |
| `embra token create --scope … --name … --ttl …` | Machine token | `dev`, `viewer`, `agent` or `ci` | **Required**, 1 minute to 90 days. Customers can't create one yet (see below) |
| Connecting an OAuth app | App token | Never above the granter's role | Access token 1 hour, refresh token 30 days; the connection lives until you revoke it: [Connect an app](/en/huong-dan/ket-noi-app/) |

- **Every token expires.** Owner and admin tokens can't be created through the API or CLI.
- **A token is never stronger than its creator.** On every request, Embra recomputes its rights from the creator's *current* role:

  | Creator is | Their tokens |
  |---|---|
  | Demoted from admin to developer | Only developer rights from the next request |
  | Demoted to viewer | The `agent` and `ci` tokens they created **stop working** |
  | Removed from the workspace | **All** their sessions and tokens are revoked at once, including CI tokens a pipeline is using |

- Creating a token is web only, and customers can't do it yet: `embra token create` is refused with an `embra login` token (`HUMAN_REQUIRED`) and the console has no create-token button. Only `embra login --agent` issues a token (`agent` scope).
- `embra token list`: each token's kind, creator, last use and expiry. `embra token revoke <id>`: revoke one.
- `embra logout` revokes the token it uses on the server before removing it from the machine. If the revoke fails, the CLI still removes the local token and prints a warning with the console link so you can revoke it by hand.
- On the web: **Cài đặt → "Token & thiết bị"** (Settings → Tokens & devices) lists active tokens (kind, role, expiry, last use) with a **"Thu hồi"** (revoke) button. Owners and Admins see every token; other roles see only their own. An Owner can revoke any token; an Admin can revoke any token except an Owner's (that row shows **"Chỉ owner"**, owner only); other roles can revoke only their own. This page cannot create tokens.

## Inviting members

Invite on the web under **Cài đặt → Thành viên** (settings, members). `embra members list` only lists them.

| Rule | Detail |
|---|---|
| Who invites whom | Owners invite Admins, Developers and Viewers. Admins invite Developers and Viewers |
| Second owner | **Nobody is invited straight in as owner.** Invite as Admin, then an owner promotes them |
| Invite lifetime | **14 days**. Inviting the same email again refreshes it |
| Accepting with GitHub | The GitHub account's **primary** verified email must match the invited email. A secondary email doesn't count |
| Accepting with Google | The Google account needs a verified email, not already used by another Embra account |
| Last owner | A workspace always keeps at least one owner. Removing or demoting the last owner is refused (`LAST_OWNER`) |
| Removed people | Can't start a new trial workspace on their own; an owner has to invite them again |

**People who already have a workspace can still accept** (a trial workspace, or an agency member working for several clients). The invite is accepted on their **next sign-in**, with the invited email. Someone already signed in sees "Lời mời vào …: đăng xuất rồi đăng nhập lại để nhận" (invite to …: sign out and back in to accept) in the **Workspace** menu, and switches between workspaces from that menu afterwards.

## Agencies working for a business

Recommended split: **the business owner is Owner, the agency is Developer.** The agency deploys staging and prepares production plans, and the business owner (or an Admin on their side) approves production, because a Developer can't approve.

If the agency created the workspace, hand it over like this:

1. The agency invites the business owner as **Admin**.
2. The business owner signs in. The agency (still an owner) promotes them to **Owner**.
3. The business owner demotes the agency to **Developer**, or removes them when the contract ends.

:::caution[Check CI and agent tokens before step 3]
Tokens belong to whoever created them, so removing the agency stops every token the agency created, immediately; demoting the agency to Viewer stops their `agent` and `ci` tokens too. If a pipeline must keep running, someone who is staying should create a new token first.
:::

## Activity history

**Hoạt động** (activity) shows the **person's name** with their role (for example "lan (Developer)"). Recorded: invites, accepted invites, revoked invites, role changes, removals, token creation and revocation.

## The Embra team

- Tokens the Embra team creates always expire and always carry a reason. You see "Đội Embra đã tạo token để truy cập workspace. Lý do: …" (the Embra team created a token to access the workspace; reason: …) in Activity.
- When the Embra team views your logs, metrics, build logs, database URL or an export, Activity records it with the reason. Repeated views are grouped into one entry.
- When supporting you at your request, the Embra team can create a short-lived person token to **approve on your behalf** (for example a production plan). That token also shows in Activity with its reason.
- An owner can revoke an Embra team token at any time with `embra token revoke`. A token with owner scope is tied to the owner, so an Admin can't revoke that kind.

## Not yet available

- **No per-environment permissions.** A developer can still set secrets and domains, see the database URL, pause, and roll back code on production. Only approving deploys is locked.
- **CLI and machine tokens can't be limited to one project or environment**; they work across the whole workspace. Only apps connected through OAuth can be pinned to one project.
- **No two-person approval.** An admin who creates a production plan can approve it themselves.
- **No "Guest: view and approve" role.**
- No SSO.

## Related error codes

| Code | Meaning | What to do |
|---|---|---|
| `FORBIDDEN_SCOPE` | Your role or token isn't allowed to do this | Ask an Owner or Admin |
| `HUMAN_REQUIRED` | This is web-console only, and you're using an Owner's or Admin's `embra login` token, or a machine token with a person's role | Do it on the web console; the CLI prints the link |
| `REAUTH_REQUIRED` | Your web sign-in is older than 12 hours | Sign in again on the web |
| `FORBIDDEN_SCOPE` (connected app) | The app has no scope for this action | Connect again and tick the scope, or do it on the web |
| `LAST_OWNER` | This change would leave the workspace with no owner | Promote someone else to owner first |
