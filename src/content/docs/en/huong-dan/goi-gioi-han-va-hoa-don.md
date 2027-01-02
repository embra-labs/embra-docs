---
title: Plans, limits and invoices
description: Usage pricing (account fee, databases, real RAM use, disk, bucket, egress), how VND invoices are computed with examples, limits and what happens when you exceed them, RAM and disk ceilings, late payment, the old pool plans.
sidebar:
  order: 13
---

Embra bills what you use, in VND. You top up your balance first, and at the end of each cycle Embra deducts the invoice from it. The price is exactly the amount you transfer: Embra has no legal entity yet, so no VAT is added and no VAT invoice is issued. How to top up: [Account, free plan and payment](/en/huong-dan/tai-khoan-va-goi/#topping-up-with-vietqr).

## Prices

All prices are VND per month. 1 GB = 1 GiB.

| Item | Price | How it is counted |
|---|---|---|
| Account fee | 49.000đ | Once per account, however many workspaces |
| Production database | 79.000đ | Each database, for databases 1 to 3. From the 4th: 49.000đ. Prorated by the hours the database exists |
| RAM | 260.000đ / GiB | Real RAM use, not reserved RAM. See below |
| Database disk | 8.000đ / GB | Measured database size |
| Bucket | 3.500đ / GB | Bucket size |
| Egress | First 1 TB free | Per account per month. Beyond 1 TB: 200đ / GB |
| Staging, preview, fork database | 0đ database fee | When the environment has no verified custom domain. With one, it is charged as production |
| CPU | 0đ | Not charged |

Source price list: [embra.cloud/bang-gia](https://embra.cloud/bang-gia/) (Vietnamese).

## How invoices are computed

Invoice = account fee + databases + RAM, plus disk, bucket and egress if you use them.

| Item | How it is computed |
|---|---|
| Database | The monthly fee split by the hours the database exists. A database that runs 10 days of a 30-day cycle pays 10/30 of 79.000đ. A partial hour counts as a full hour |
| RAM | Each day Embra measures the RAM of your services and takes the average over the whole day. RAM cost = the average over the days of the cycle × 260.000đ per GiB. A day measured for less than 80% of its time counts at the lower of its own figure and the average of the fully measured days. A workspace with no fully measured day pays 0đ for RAM. Cycles that started before 01/01/2027 use the day's p95 instead of the average |
| Disk, bucket | Measured size × price per GB |
| Egress | The part over 1 TB in the month × 200đ per GB |
| Staging, preview, fork | No database fee, unless the environment has a verified custom domain: from verification, Embra charges it as production by the hour |

RAM, disk, egress and bucket count for every workspace, including previews and forks.

Coming from the free plan, the cycle starts on the day you top up. Coming from the trial, it starts on the day the trial ends. If you never topped up, the workspace is paused when the trial ends, nothing is billed, and the cycle starts on the day you top up: see [The trial](/en/huong-dan/tai-khoan-va-goi/#you-never-topped-up). If you had a workspace before and open a new one, the cycle starts on the day you open it. To see what has accrued, open **"Thanh toán"** (Billing) and read the **"Dự kiến tháng này"** (estimate this month) card. It is an estimate from measured usage; the real invoice follows usage at the end of the cycle.

### Example: small app

1 database running the whole month, real RAM use 0,15 GiB, database 0,5 GB, egress under 1 TB.

| Line | Calculation | Amount |
|---|---|---|
| Account fee | | 49.000đ |
| Database | 1 × 79.000đ | 79.000đ |
| RAM | 0,15 × 260.000đ | 39.000đ |
| Disk | 0,5 × 8.000đ | 4.000đ |
| **Total** | | **171.000đ** |

### Example: agency with 10 projects

10 databases running the whole month, real RAM use 1,5 GiB, database size 10 GB, no buckets, egress under 1 TB.

| Line | Calculation | Amount |
|---|---|---|
| Account fee | | 49.000đ |
| Database | 3 × 79.000đ + 7 × 49.000đ | 580.000đ |
| RAM | 1,5 × 260.000đ | 390.000đ |
| Disk | 10 × 8.000đ | 80.000đ |
| **Total** | | **1.099.000đ** |

Both examples come from the price list, with no promo credit. The real invoice follows measured usage.

## Limits

| Item | Max | When exceeded |
|---|---|---|
| Workers | 2 | No deploy plan can be created |
| Cron | 5 | No deploy plan can be created |
| Custom domains | 5 | Adding a domain is refused |
| PR previews | 1 | New PRs get no preview |

- Console, CLI or API actions over the limits above are refused with [`QUOTA_EXCEEDED`](/en/loi/#quota_exceeded), and the message names which limit it hit. Embra refuses before doing anything, so running apps and data are not affected.
- Domains are counted across all environments of the workspace, and `shop.vn` and `www.shop.vn` are two domains.
- The free plan and the trial have their own limits: see [The free plan](/en/huong-dan/tai-khoan-va-goi/#the-free-plan) and [The trial](/en/huong-dan/tai-khoan-va-goi/#the-trial).

## RAM and disk ceilings

A ceiling is the most you allow, not a price. You still pay measured usage, so a high ceiling costs nothing extra while the app doesn't use it. Set it under **Cài đặt** (Settings) → **"Tài nguyên"** (Resources).

| Item | Ceiling | Can change |
|---|---|---|
| RAM per app service | 128 MiB to 2 GiB, in 64 MiB steps | Up and down. New production apps start at 512 MiB |
| Postgres RAM | Up to 2 GiB | Increase only, no restart |
| Postgres disk | Up to 50 GB | Increase only, no restart |

- If the machine is full the request is refused with [`CAPACITY_UNAVAILABLE`](/en/loi/#capacity_unavailable).
- Setting an app ceiling below what the app currently uses can get it OOM-killed. The console warns you before you confirm.
- A running Postgres cannot shrink RAM or disk yet: [Resizing a database](/en/huong-dan/database/#resizing-a-database).

## Low balance and late payment

If the balance runs out mid-cycle, Embra stops nothing. Embra emails you when the balance is low and when it is empty, so you have time to top up before the invoice is deducted.

If the end-of-cycle invoice is more than the balance, it becomes overdue and the overdue ladder in the [Terms](https://embra.cloud/terms/#goi) applies (Vietnamese):

- No new production databases, and no raising app or database size, until it is paid. Lowering still works.
- Embra doesn't suspend automatically. If the Embra team suspends, it emails you first; the app stops, the database and backups keep running.
- Databases and backups never stop because of money.

## Old plans (pool)

Workspaces on a pool, Start, Build or Grow plan keep the price they paid until the end of the paid period. These plans are not sold to new accounts. Full rules: [Terms, section 4](https://embra.cloud/terms/#goi) (Vietnamese). A summary:

| Item | Pool plan |
|---|---|
| Suggested sizes | **Khởi đầu** (Starter) 768 MiB RAM + 3 GB disk, 249.000đ per month. **Tăng trưởng** (Growth) 2,5 GiB + 15 GB, 649.000đ per month. Includes the data insurance fee |
| Custom | RAM 20.000đ per 128 MiB (from 512 MiB), disk 10.000đ per GB (from 1 GB, max 50 GB). **Bảo hiểm dữ liệu** (Data insurance) 99.000đ, once per billing account. Each line rounded down to 1.000đ |
| 14 days overdue | Embra may suspend the workspace after at least 3 working days' notice by email |

### How the pool is split

| Part | Taken from the pool |
|---|---|
| Production app | RAM by the app's size. Each worker takes another share of that size. Cron does not count |
| Staging, previews | Pool RAM, no separate charge |
| New Postgres | 1.5 GB disk |
| Each bucket | 512 MiB disk |

- A deploy that does not make an app take more of the pool is always accepted, including a hotfix or rollback while the pool is over its limit.
- If the pool is too small, lower another app's size in **Cài đặt** (Settings) → **"Tài nguyên"** (Resources), or increase the pool.

### Increasing and lowering the pool

Only the **Owner** can change the pool, under **"Thanh toán"** (Billing) → **"Pool của workspace"** (Workspace pool) → **"Đổi pool"** (Change pool). The console shows the amount before you confirm.

| | **"Tăng pool"** (Increase pool) | **"Giảm pool"** (Lower pool) |
|---|---|---|
| Takes effect | Once fully paid. Balance is used first | Immediately |
| Money | Daily-prorated part from today to the end of the period, rounded down to 1.000đ. In a 31-day period, adding 256 MiB RAM (40.000đ per month) on day 17 costs 19.000đ | Unused part from tomorrow to the end of the period, rounded up, into your balance |
| Refused when | The machine has no room ([`CAPACITY_UNAVAILABLE`](/en/loi/#capacity_unavailable)); money that already arrived goes to your balance | The new pool is smaller than the size given to apps and Postgres |

- Embra can't increase and lower at the same time, so change one thing after the other.
- The transfer code of an increase order works until the end of the period. Money arriving later or not enough goes to your balance; the pool does not change.
- An overdue invoice does not block increasing or lowering the pool.

## See also

- [Account, free plan and payment](/en/huong-dan/tai-khoan-va-goi/)
- [Inviting members and working with an agency](/en/workspace/thanh-vien-va-agency/)
- [`QUOTA_EXCEEDED`](/en/loi/#quota_exceeded)
- [Pricing](https://embra.cloud/bang-gia/) and [Terms](https://embra.cloud/terms/) (Vietnamese)
