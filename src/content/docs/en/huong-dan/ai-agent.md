---
title: Using Embra with an AI agent
description: Let Claude Code, Cursor, Copilot or ChatGPT read the Embra docs and prepare your repo for deploy, with an AGENTS.md template.
sidebar:
  order: 8
---

AI agents (Claude Code, Cursor, GitHub Copilot, ChatGPT…) do best at **preparing the repo**: port, health check, `embra.toml`, migrations, Dockerfile. You push to GitHub and Embra builds and deploys as usual. Anything that needs permissions, like setting production secrets and approving production, you do on the web: an `agent` token, an `embra login` token and a connected app can't do these things. An agent that can run `embra` on a machine where you ran `embra login` still uses your token for the rest: see [An agent running the CLI in your terminal](#an-agent-running-the-cli-in-your-terminal). To connect Claude.ai or a client that doesn't run on your machine: [Connect an app through remote MCP](/en/huong-dan/ket-noi-app/).

## Let the agent read the docs

Give the agent `https://docs.embra.cloud/en/llms.txt` first. It is an index with a line per page and rules for agents, so the agent picks the pages to read instead of reading everything.

| URL | Contents |
|---|---|
| `/en/llms.txt` | Index, one line per page, linking the `.md` version |
| `/en/<page>.md` | Markdown of one page, e.g. `/en/huong-dan/deploy-tu-github.md` |
| `/en/llms/deploy.txt`, `migration`, `recovery`, `errors`, `account` | Bundles by topic, lighter than the full set |
| `/en/llms-full.txt` | All docs in one file |
| `/en/llms-small.txt` | All docs without edge cases, notes and the error catalogue |
| `/reasons.json` | Every `reason_code`: HTTP, retryable, `next_action`, exit code, docs links |

Vietnamese versions: drop the `/en` prefix (`/llms.txt`, `/llms-full.txt`). If the agent can't fetch URLs, open the file in a browser and paste the part you need into the chat.

## Add AGENTS.md to the repo

Create `AGENTS.md` at the repo root: Claude Code, Cursor, Copilot and Codex all read it. Copy the template below and fill in the two lines marked `<…>`.

```markdown
# AGENTS.md

This app deploys to Embra. Docs: https://docs.embra.cloud/en/llms.txt

## Embra requirements
- Deploy config lives in `embra.toml` at the repo root. Unknown fields or wrong types are rejected.
- The app listens on `0.0.0.0`, port from the `PORT` variable (default 3000). Never `127.0.0.1`.
- `GET` on `health_path` (default `/`) must return 2xx. A 3xx redirect does not pass.
- The filesystem is read-only. Only `/tmp` is writable. User uploads go to the S3 bucket (`S3_*` variables).
- Postgres: set `database = true` under `[deploy]` and read the connection string from `DATABASE_URL`. Never set `DATABASE_URL` yourself.
- Migrations: SQL files `NNNN_name.sql` in `migrations/`. Never edit a file that already ran; add a new one with a higher number.
- The app does not run migrations on startup (its database account cannot change the schema).
- Builds get no secrets. `[build] env` must not contain secret values.

## What the agent does not do
- Never write secret values into code, `embra.toml` or commits. When a new secret is needed, list the variable name in the PR description so someone with access sets it on the web (Cài đặt → Secrets).
- Never approve, delete or export on Embra. Production waits for an Owner or Admin, unless the owner turned on agent auto-deploy.
- Never run `embra approve`, `embra export`, `embra token create` or `embra login` (unless the user asks), and never ask for a CLI sign-in code. On `HUMAN_REQUIRED` or `REAUTH_REQUIRED`: stop and tell the user to do it on the web.

## Project commands
- Install and build: <build command, e.g. npm ci && npm run build>
- Run locally: <start command, e.g. PORT=3000 npm start>
```

With Claude Code, also create `CLAUDE.md` at the repo root with one line:

```markdown
@AGENTS.md
```

## A prompt to hand over the work

Paste this into the agent once `AGENTS.md` is in place:

```text
Read https://docs.embra.cloud/en/llms.txt (then the pages you need) and AGENTS.md. Check whether this repo is ready to run on Embra:
port and 0.0.0.0, a health check that returns 2xx, no file writes outside /tmp, no migrations on startup,
a valid embra.toml. Fix what is missing. List the secrets the app needs (names only, no values).
Don't change the app's behaviour beyond these points.
```

If the repo already has Prisma or other ORM migrations, add: "Convert the migrations to `migrations/NNNN_name.sql` following the Database and migrations page."

For an app that uses Supabase, take [the prompt on the Supabase page](/en/chuyen-nha/tu-supabase/#hand-it-to-an-ai-agent): its database and migrations are set up differently.

## Check before you push

Agents make mistakes, so run these four quick checks before pushing:

1. Compare `embra.toml` with [Prepare your app](/en/huong-dan/chuan-bi-app/#embratoml).
2. Run the app locally with `PORT=3000`, open `http://localhost:3000<health_path>` and see a 2xx.
3. Look through the diff for anything that looks like a secret (API keys, passwords, connection strings).
4. Review new migration files: numbers in order, no old file edited.

If a deploy fails, paste the exact error code and the build log to the agent, with a link to [Error codes and fixes](/en/loi/) so it can follow the fix described there.

## Agents using the CLI and MCP

`embra mcp` lets an agent call Embra directly with an `agent` token. That token can read, build, deploy staging and create production plans, but **never** approve, delete, export or read the database URL. See [Permissions](/en/workspace/phan-quyen/).

An `agent` token can't read secrets through the API, but when the agent deploys to `dev` or staging, the code it deploys runs with that environment's secrets and `DATABASE_URL`. If that code prints them to the log or returns them through the app's URL, the agent can read them. Treat the agent as able to read the secrets and data of every environment it can deploy to, and keep production secrets out of `dev`/staging.

The `agent` token: you (a person) run `embra login --agent` once and approve in the browser. The token is stored in its own file, `config.agent.json`. Your own token is still in `config.json` on the same machine; see the next section. No CLI yet: [Install the CLI](/en/cli/cai-dat/).

Set up MCP in Claude Code, Codex or Cursor: [MCP for AI agents](/en/huong-dan/mcp/). If you'd rather not install the CLI, or you use Claude.ai: [Connect an app through remote MCP](/en/huong-dan/ket-noi-app/).

## Let an agent deploy code to production on its own

By default a production plan through a token waits for your approval. When an owner turns on **Cài đặt › Duyệt deploy › Cho agent tự deploy code** (Settings › Deploy approval › let agents deploy code; owner only, web only), an agent can deploy a build of the tracked git branch by itself, if it only changes code, has no migration, isn't the first deploy and isn't over 6 in 60 minutes. The owner gets an email each time. Full conditions, wait reasons and examples: [Let an agent deploy code on its own](/en/huong-dan/agent-tu-deploy/).

New code can still delete or leak data through the app's own database access. The safety net is the email, rollback and database restore, not an approval step.

## An agent running the CLI in your terminal

Claude Code, Cursor and Codex can run terminal commands. When the agent types `embra …` (not through `embra mcp`), the CLI uses the token in `config.json`, the one you got from `embra login`. Embra can't tell whether you or the agent typed the command, so since 09/12/2026 this token is blocked from anything that can't be undone, like a machine token. Those actions are web console only.

| `embra login` token | Actions |
|---|---|
| Refused (`HUMAN_REQUIRED`) | Approve, export, create tokens, delete the workspace, turn on auto-deploy, buy staging. On **production**: delete an environment, roll back, import a database, set or delete secrets, domains, pause, change the GitHub source, get `db url` |
| Still allowed | Build, deploy `dev` and staging, create production plans (they wait, unless the owner turned on auto-deploy; reason **Đề xuất qua token**, proposed via token), read logs and metrics, secrets and the rest on staging and preview |

When refused, the CLI also prints a line `làm trên web console: <URL>` (do it on the web console). An agent that gets `HUMAN_REQUIRED` stops and tells you.

The agent still has the rest of your permissions. Code it deploys to `dev` or staging runs with that environment's secrets and database, so it can read them. And if you [let the agent deploy code on its own](#let-an-agent-deploy-code-to-production-on-its-own), a plan through a token that meets the conditions reaches production without waiting for you.

`embra logout` revokes the token on the server before removing it from the machine. If the revoke fails, the CLI still removes the local token and prints a warning with the console link; go to **Cài đặt → "Token & thiết bị"** (Settings → Tokens & devices) and click **"Thu hồi"** (Revoke).

The CLI does notice it is running inside an agent (the `CLAUDECODE` or `EMBRA_AGENT` variable), but today it only uses that to print JSON. It blocks nothing.

To give the agent only `agent` permissions:

- Have the agent use `embra mcp`. `embra mcp` only accepts `agent` or `viewer` tokens, even when `config.json` holds yours.
- On the machine the agent runs on, don't `embra login` with your account; only `embra login --agent`. If you already did, run `embra logout`.
- Don't set `EMBRA_TOKEN` to your own token in a shell the agent uses.
