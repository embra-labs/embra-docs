---
title: Auto-sleep without requests
description: Turn on auto-sleep for staging, preview or production, how long waking takes, which apps stay awake, and how RAM is billed.
sidebar:
  order: 10
---

Staging, preview and small apps often get only a few visits a day. With auto-sleep on, an environment that gets no request for a while uses almost no RAM for its app and database, and its data stays as it is. The next request wakes the environment and then gets its answer.

Auto-sleep is off by default in every environment.

| Environment | Sleeps after | Who can turn it on | Where |
|---|---|---|---|
| Staging, preview | 5 minutes | Owner, Admin, Developer | Console or CLI |
| Production | 15 minutes | Owner, Admin | Console |

In production, the first visitor after the app falls asleep waits 1–2 seconds longer. Keep an app awake if every request must be fast, for example when it receives payment webhooks with a time limit.

## Turn it on

1. Open the environment → **Cài đặt** (Settings) → **Automation**.
2. Turn on **Tự ngủ sau 5 phút không có request** (Sleep after 5 minutes without a request; production says 15).

For staging and preview you can also use the CLI:

```bash
embra env auto-sleep <project>/<env> on
```

While the environment sleeps, the console shows **Sleeping** on the app and Postgres.

## How long the first request waits

Embra holds the request until the app is awake, so a visitor sees a slower page load, not an error.

| Asleep for | First request |
|---|---|
| Under 7 days | About 1–2 seconds, measured on 31/12/2026 with small apps and with a Supabase environment |
| 7 days or more | The app and database start from scratch, so it takes as long as an app start. A Supabase environment takes about 15 seconds |

If the app is not awake after 25 seconds, browsers get a "starting" page that reloads itself. API clients get HTTP `503` with `Retry-After: 3`.

## When it stays awake

- The app has a worker or cron. They run in the background and would stop too.
- A connection is open, for example a WebSocket.
- A deploy, a backup or another operation is still running.
- It already slept 6 times within an hour. Embra leaves it awake until that hour has passed.
- It was last deployed before 31/12/2026. Deploy it once more.

Bots wake an app just like people do, so a public URL may wake many times without you visiting it.

## What your app should expect

- Timers inside the web process (`setInterval`, `node-cron`, Celery beat) stop while it sleeps. If something must run on time, declare a cron or worker; the environment then no longer sleeps.
- Connections to your Embra Postgres are still open after waking. Connections to outside services may have been closed by the other side, so the app must be able to reconnect.
- Data held in RAM survives a sleep under 7 days. Don't rely on it: a deploy or restart still clears it.

## RAM on the invoice

RAM is billed at the average over the whole day, and a sleeping environment uses close to none, so you pay for the time it is awake. For example, an app and database using 150 MiB that are awake 6 hours a day count as about 38 MiB. Disk and bucket are billed the same as when awake. Cycles that started before 01/01/2027 still use the daily p95. See [How invoices are computed](/en/huong-dan/goi-gioi-han-va-hoa-don/#how-invoices-are-computed).

## Turn it off

Turn the switch off, or run `embra env auto-sleep <project>/<env> off`. An environment that is asleep wakes on its next request and does not go back to sleep.
