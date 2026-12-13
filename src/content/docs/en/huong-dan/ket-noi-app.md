---
title: Connect Claude.ai, Claude Code, Cursor… through remote MCP
description: Paste https://mcp.embra.cloud/mcp into an MCP client, then click Cho phép (Allow) on the console. The app reads, builds and creates plans; it cannot approve or delete. How to pick scopes and revoke.
sidebar:
  order: 10
---

Use this when the MCP client runs off your machine (Claude.ai) or you'd rather not install the CLI. Any workspace member can connect an app for themselves; a Viewer can only grant **Đọc** (Read). If the client runs on your machine and you want the CLI: [MCP for AI agents](/en/huong-dan/mcp/).

Server URL: `https://mcp.embra.cloud/mcp` (streamable HTTP). The OAuth sign-in happens on `console.embra.cloud`.

## Limits

| Embra guarantees | Embra does not guarantee |
|---|---|
| An app can only read, build from the connected repo, create plans, rehearse and fork. Approve, export, restore, delete, create tokens, domains, billing and members have no scope that opens them. The server refuses, whatever the prompt says. | That the agent is immune to prompt injection. App logs are text anyone can write into. |
| A production plan created through an app stops at waiting for approval, unless an owner [turned on agent auto-deploy](/en/workspace/phan-quyen/#let-an-agent-deploy-code-on-its-own) and you granted **Tự deploy lên production** (auto-deploy to production). | That your client asks you before every tool call. That depends on the client's settings. |
| Revoking on the console takes effect on the app's next request. | |

## Connect

Every client does the same sequence: add the URL, the client opens the Embra sign-in page, you choose the scopes and click **Cho phép**.

| Client | How to add it | Tested |
|---|---|---|
| Claude Code | `claude mcp add --transport http embra https://mcp.embra.cloud/mcp`, then `/mcp` → pick `embra` → **Authenticate** | Yes (10/12/2026): connect, list projects, a production deploy was refused and waited for web approval, revoke |
| Claude.ai | Settings → Connectors → add a custom connector with the URL above | Yes (12/12/2026), **Đọc** scope: list projects, read env, deploy refused, revoke |
| VS Code, Cursor, ChatGPT, Codex | Add an HTTP MCP server with the URL above; how you enter it depends on the client | Not tested |

Claude.ai Team and Enterprise: you can't connect it for the whole organization at once. Each person adds the connector and clicks **Cho phép** on their own.

Steps on the console:

1. The client opens **Kết nối ứng dụng** (Connect an app), titled "`<app name>` muốn kết nối với Embra" (wants to connect to Embra). Sign in first if you aren't.
2. Look at the **Đã xác minh** (verified) or **Chưa xác minh** (unverified) label. The app names itself, so allow it only when you just started the connection yourself.
3. Pick the **Workspace**. Pick a **Project** to limit it to one project; the default is **Tất cả project** (all projects).
4. Tick the **Quyền** (scopes) you need. Only **Đọc** is ticked by default.
5. Click **Cho phép** (or **Từ chối**, deny). The console sends you back to the app.
6. Check: ask the agent to "list the projects in Embra". A project list means it works.

## Scopes on the consent page

| Scope label | Scope | What the app can do | Tools |
|---|---|---|---|
| **Đọc** (Read, always on) | `embra:read` | See workspace, projects, environments, operations, logs, metrics, build logs, estimates; read docs | `embra_workspace`, `embra_projects`, `embra_environments`, `embra_environment`, `embra_operation`, `embra_wait`, `embra_get_url`, `embra_search_logs`, `embra_get_metrics`, `embra_get_build_log`, `embra_estimate`, `embra_docs_*`, `embra_explain_reason` |
| **Build** | `embra:build` | Build from the connected GitHub repo | `embra_build` |
| **Deploy** | `embra:deploy` | Create plans and rehearse migrations. A production plan still waits for you | `embra_plan`, `embra_rehearse` |
| **Tự deploy lên production** (Auto-deploy to production) | `embra:deploy:auto` | Includes **Deploy**. Alone it opens no tool: the app's plans skip approval only when an owner turned on the switch on the environment, and the plan still has to meet the [conditions](/en/workspace/phan-quyen/#let-an-agent-deploy-code-on-its-own). Not ticked by default | (same as **Deploy**) |
| **Fork** | `embra:fork` | Ask for a production fork (an Owner or Admin approves), see forks, read a fork's access key | `embra_fork`, `embra_fork_status`, `embra_fork_access` |

- A scope your role can't grant is locked, with "Role của bạn trong workspace này không cấp được quyền này." (your role in this workspace can't grant this).
- With a **Project** chosen, the server refuses every request outside that project, even if the app asks.
- The remote server has no `embra_deploy_directory` (directory upload), because it can't read a folder on your machine. To upload a directory, use [`embra mcp`](/en/huong-dan/mcp/).
- To add a scope to a connected app, connect again and tick it.

## See and revoke apps

1. Open **Cài đặt › Ứng dụng đã kết nối** (Settings › Connected apps). Each row shows the app, its scopes, the project and the last use.
2. Click **Thu hồi** (revoke) next to the app, then **Thu hồi ứng dụng** to confirm. The console says **Đã thu hồi ứng dụng**.
3. Check: ask the agent to call a tool again. The request is refused. **Hoạt động** (Activity) has a line recording the revoke.

- You need a web session signed in within the last 12 hours. Older than that, the console asks you to sign in again first ([`REAUTH_REQUIRED`](/en/loi/#reauth_required)).
- Owners and Admins see and revoke every app in the workspace. Other roles see only their own.

<details>
<summary>Tokens, lifetime and a granter whose role changes</summary>

- An access token lasts 1 hour; a refresh token lasts 30 days and rotates on every use. The client refreshes by itself; you don't see it. The connection has no lifetime of its own: it lives until you revoke it.
- An app never has more rights than its granter's current role. If the granter is demoted to Viewer, an app with any write scope (**Build**, **Deploy**, **Fork**) stops working entirely; only an app with just **Đọc** (Read) can still read. If they're removed from the workspace the app loses access on the next request.
- What the app does (builds, plans) shows in **Hoạt động** with "qua `<app name>`" (via).

</details>

## What an app can never do

These can only be done on the web console, whatever scopes the app holds:

- Approve a production plan, including a plan the app itself created.
- Export, delete an environment or the workspace, restore and switch a database.
- Create tokens, change secrets, domains, members, the plan and payments.
- Turn on the **Cho agent tự deploy code** (let agents deploy code) switch.

An app that calls these gets `FORBIDDEN_SCOPE`: "Ứng dụng đã kết nối không được dùng thao tác này. Làm trên web console hoặc CLI." (a connected app can't use this action).

## Common errors

| You see | Do this |
|---|---|
| The consent page says "Yêu cầu hết hạn hoặc đã dùng" (request expired or already used) | A connection request lives 10 minutes and works once. Start the connection again from the client |
| "Ứng dụng chưa được cấp quyền `embra:build`…" ([`FORBIDDEN_SCOPE`](/en/loi/#forbidden_scope)) | The app lacks the scope for the tool it just called. Revoke, connect again and tick that scope |
| The app reports 401 | The connection was revoked, its granter left the workspace, or its granter was demoted to Viewer while the app has a write scope. Connect again (a Viewer can only grant **Đọc**) |
| An app's production plan stops at waiting for approval | By design. An Owner or Admin approves on the web: [Staging, production and approval](/en/huong-dan/staging-production-va-duyet/) |

## See also

- [Members and permissions](/en/workspace/phan-quyen/): which channel can do what, the auto-deploy switch.
- [MCP for AI agents](/en/huong-dan/mcp/): `embra mcp` running on your machine.
- [Using Embra with AI agents](/en/huong-dan/ai-agent/)
- [Error codes and fixes](/en/loi/)
