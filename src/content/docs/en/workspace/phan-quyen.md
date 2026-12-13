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
| **Create tokens** | ✓ | ✓ | ✓ ² | | | | Web only: [see Tokens](#tokens) |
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
- **Machine tokens**: the `embra login --agent` token (`agent` scope), tokens from `embra token create` and the initial setup token. `ci` and `agent` tokens are created on the web ([Tokens](#tokens)). A machine token leaked in a file or a CI log still can't approve, delete production or export data.
- **OAuth apps** can only call a fixed list of operations (read, build, plan, rehearsal, fork). Anything outside the list is refused: [Connect Claude.ai, Claude Code, Cursor… through remote MCP](/en/huong-dan/ket-noi-app/).

## Let an agent deploy code on its own

The owner can turn this on per production environment so plans from a token or app go live when only code changed, from the tracked git branch. Off by default. Conditions, wait reasons and examples: [Let an agent deploy code on its own](/en/huong-dan/agent-tu-deploy/).

## Tokens

| How it's made | Kind | Role | Lifetime |
|---|---|---|---|
| `embra login` | Person token | Your role | 30 days by default |
| `embra login --agent` | Machine token | `agent`, for `embra mcp` | 7 days by default |
| `embra token create --scope … --name … --ttl …` | Machine token | `dev`, `viewer`, `agent` or `ci` | **Required**, 1 minute to 90 days. Only works with a token other than `embra login` (for example one made on the web); an `embra login` token gets `HUMAN_REQUIRED` |
| Connecting an OAuth app | App token | Never above the granter's role | Access token 1 hour, refresh token 30 days; the connection lives until you revoke it: [Connect an app](/en/huong-dan/ket-noi-app/) |

- **Every token expires.** Owner and admin tokens can't be created through the API or CLI.
- **A token is never stronger than its creator.** On every request, Embra recomputes its rights from the creator's *current* role:

  | Creator is | Their tokens |
  |---|---|
  | Demoted from admin to developer | Only developer rights from the next request |
  | Demoted to viewer | The `agent` and `ci` tokens they created **stop working** |
  | Removed from the workspace | **All** their sessions and tokens are revoked at once, including CI tokens a pipeline is using |

- Creating a token is web only. `embra token create` is refused with an `embra login` token (`HUMAN_REQUIRED`), so your own CLI can't create tokens. `embra login --agent` still issues an `agent`-scope token.
- `embra token list`: each token's kind, creator, last use and expiry. `embra token revoke <id>`: revoke one.
- `embra logout` revokes the token it uses on the server before removing it from the machine. If the revoke fails, the CLI still removes the local token and prints a warning with the console link so you can revoke it by hand.
- On the web: **Cài đặt → "Token & thiết bị"** (Settings → Tokens & devices) lists active tokens (kind, role, expiry, last use) with a **"Thu hồi"** (revoke) button. Owners and Admins see every token; other roles see only their own. An Owner can revoke any token; an Admin can revoke any token except an Owner's (that row shows **"Chỉ owner"**, owner only); other roles can revoke only their own. The **Tạo token** button is on the same page: see [Create a token on the web](#create-a-token-on-the-web).

### Create a token on the web

Owners, Admins and Developers can create tokens; Viewers don't see the button.

1. Go to **Cài đặt → "Token & thiết bị"** (Settings → Tokens & devices) and click **Tạo token** (create token).
2. Enter a **Tên** (name, up to 64 characters), pick a **Vai trò** (role) and a **Hạn** (expiry: 7, 30 or 90 days, default 30), then click **Tạo**.
3. Click **Sao chép** (copy) and store the token in your secret store (for example a GitHub repository secret). **The token is shown once**: after you close the dialog with **Xong** (done) you can't see it again; if you lose it, create a new one.
4. The token appears in the list; click **Thu hồi** (revoke) when you stop using it.

You need a web session signed in within the last 12 hours; otherwise you get [`REAUTH_REQUIRED`](/en/loi/#reauth_required). Sign in again and retry.

| **Vai trò** to pick | Use for | Creator needs |
|---|---|---|
| **CI** | A CI job that only runs migration rehearsals (`embra plan`) | Developer or above |
| **AI agent** | A job or agent that builds and deploys (`embra build`, `embra deploy`). Production plans still wait for your approval unless an owner turned on [auto-deploy](/en/huong-dan/agent-tu-deploy/) | Developer or above |
| **Developer**, **Chỉ xem** (view only) | Scripts that run with that role's rights | Your role equal to or above the chosen one |

A `ci` token can't build or create plans. CI job example: [CI example](/en/cli/exit-code-va-json/#ci-example).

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
