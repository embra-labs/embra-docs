---
title: What's new
description: "Embra changes by date since 31/10/2026: backups, restore, plans, CLI, MCP."
sidebar:
  order: 99
---

Only changes that are running in production, newest first.

## 31/12/2026

Environments can sleep when no request comes in and wake on the next one: staging and preview after 5 minutes, production after 15. The switch is under **Cài đặt › Automation** (Settings › Automation) and is off by default. Apps with a worker or cron stay awake. [Auto-sleep without requests](/en/huong-dan/tu-ngu/)

RAM is billed at the average over the whole day instead of the daily p95, still at 260.000đ per GiB. It applies to cycles starting on or after 01/01/2027. [How invoices are computed](/en/huong-dan/goi-gioi-han-va-hoa-don/#how-invoices-are-computed)

## 13/12/2026

Create tokens on the web: **Cài đặt › Token & thiết bị** (Settings › Tokens & devices), the **Tạo token** button, pick a role (**CI**, **AI agent**, **Developer**, **Viewer**) and an expiry of 7, 30 or 90 days. The token is shown once; you need a web sign-in from the last 12 hours. [Create a token on the web](/en/workspace/phan-quyen/#create-a-token-on-the-web)

## 12/12/2026

An owner can let agents deploy code to production on their own. The **Cho agent tự deploy code** (let agents deploy code) switch is under **Cài đặt › Duyệt deploy** (Settings › Deploy approval) and is off by default. A plan through a token only runs by itself when it builds the tracked git branch, changes only code, has no migration and isn't over 6 an hour; the owner gets an email each time. [Let an agent deploy code on its own](/en/huong-dan/agent-tu-deploy/)

## 11/12/2026

Usage-priced accounts have a **spend cap**. The default is 1.5 times the monthly forecast, at least 200,000đ, rounded up to 10,000đ. A cycle's invoice never goes above the cap: the excess is dropped in the order egress, bucket, DB disk, RAM; the account fee and database fees are never cut. Creating another database is refused with [`SPEND_CAP_EXCEEDED`](/en/loi/#spend_cap_exceeded) when the forecast would go over the cap. Lowering the cap applies at once; raising or removing it applies from 00:00 the next day, and the console has no place for it yet. Egress is not throttled when the cap is reached.

## 10/12/2026

Remote MCP: Claude.ai, Claude Code and other MCP clients connect with the URL `https://mcp.embra.cloud/mcp`, no CLI needed. You pick the scopes on the console, and see and revoke apps under **Cài đặt › Ứng dụng đã kết nối** (Settings › Connected apps). An app can't approve or delete. Tested with Claude Code and Claude.ai; other clients not tested. [Connect an app through remote MCP](/en/huong-dan/ket-noi-app/)

## 09/12/2026

An `embra login` token can no longer approve, export, create tokens, delete the workspace or turn on auto-deploy; on production it also can't delete an environment, roll back, import a database, change secrets, domains, pause, change the GitHub source or get `db url`. These are web console only; the CLI prints the link. `embra logout` revokes the token on the server. Row-level undo is turned off. [Members and permissions](/en/workspace/phan-quyen/#actions-that-need-a-real-person)

## 08/12/2026

Usage pricing for new accounts: account fee, a fee per production database, real RAM use, disk, bucket and egress. 14-day trial; when it ends, usage pricing starts if you have topped up. If you never topped up, the workspace is paused, data is kept for 30 days, then deleted. Top up by VietQR; the console shows **Dự kiến tháng này** (estimate this month). Owners set RAM and disk ceilings under **Tài nguyên** (Resources). Pool plans are no longer sold to new accounts; current customers keep their price until the paid period ends. [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/)

## 27/11/2026

A database with no new writes since the last backup: **"Mốc mới nhất"** (latest point) in the restore dialog is now the current time, not the time of the last backup. [Backups and restore checks](/en/huong-dan/backup-va-kiem-khoi-phuc/#restore-range)

## 17/11/2026

Pool plans (Khởi đầu, Tăng trưởng) are on sale. The base fee on the invoice is labelled **"Bảo hiểm dữ liệu"** (data insurance). New customers only see pool plans; workspaces on the old plans are unchanged. [Pricing](https://embra.cloud/bang-gia/)

## 17/11/2026

Workspaces on a pool plan can grow a running Postgres without rebuilding the database. [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/)

## 16/11/2026

`embra db insurance` and the console show the offsite backup lock state, read directly from S3. [Offsite backup lock](/en/huong-dan/backup-va-kiem-khoi-phuc/#offsite-backup-lock)

## 15/11/2026

Paid plans: the backup copy on Cloudfly is locked with S3 Object Lock (COMPLIANCE) for 3 to 4 days, extended continuously. Nobody can delete it while locked, not even Embra. [Offsite backup lock](/en/huong-dan/backup-va-kiem-khoi-phuc/#offsite-backup-lock)

## 14/11/2026

**"Kiểm restore"** (restore checks) in the console: the latest restore test, RTO, each backup check, and the **"Kiểm ngay"** (check now) button. [Backups and restore checks](/en/huong-dan/backup-va-kiem-khoi-phuc/)

## 13/11/2026

Paid plans: every day Embra test-restores the database on an isolated copy and measures the RTO; every hour it checks the WAL in the backup has no gap. [Database backups](/en/huong-dan/backup-va-kiem-khoi-phuc/#database-backups)

## 05/11/2026

`embra mcp` accepts a read-only `viewer` token, a `--toolsets` option to drop tools, and pinning to a project. CLI 0.1.2 adds tools that look up error codes and docs. [MCP for AI agents](/en/huong-dan/mcp/#read-only-and-fewer-tools)

## 05/11/2026

Database backups are copied to Cloudfly object storage in Hanoi, synced about every minute. [Database backups](/en/huong-dan/backup-va-kiem-khoi-phuc/#database-backups)

## 04/11/2026

The CLI installs with `install.sh`, with minisign signature verification (`--require-signature`). [Installing the CLI](/en/cli/cai-dat/)

## 03/11/2026

The docs have `/llms.txt` and a Markdown version of every page (`/<slug>.md`) for AI agents. [For AI agents](/en/huong-dan/ai-agent/)

## 31/10/2026

Upgrading a plan: it applies once paid. Downgrading: it applies from the start of the next cycle. [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/)

## 31/10/2026

An agency can create workspaces for clients under one agency account and prepay 3, 6 or 12 months. [Inviting members and working with an agency](/en/workspace/thanh-vien-va-agency/)
