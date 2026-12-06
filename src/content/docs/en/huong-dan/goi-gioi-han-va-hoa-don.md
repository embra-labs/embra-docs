---
title: Plans, limits and invoices
description: Pool plans (Khởi đầu, Tăng trưởng, custom RAM and disk), the data insurance fee, limits and what happens when you exceed them, how VND invoices are computed with examples, pool changes, late payment.
sidebar:
  order: 13
---

Each workspace buys a **pool** of RAM and disk, paid monthly in VND. The workspace's production apps, Postgres, staging, previews and buckets all share that pool. The price is exactly the amount you transfer: Embra has no legal entity yet, so no VAT is added and no VAT invoice is issued. Steps to buy: [Account, trial and payment](/en/huong-dan/tai-khoan-va-goi/#choosing-a-plan-and-paying).

## Prices

| Suggested size | RAM | Disk | Per month |
|---|---|---|---|
| **Khởi đầu** (Starter) | 768 MiB | 3 GB | 249.000đ |
| **Tăng trưởng** (Growth) | 2.5 GiB | 15 GB | 649.000đ |
| **Lớn** (Large) | 6 GiB | 50 GB | Sold when the machine has room, email hello@embra.cloud |

The prices above include the data insurance fee. If you need another size, choose your own:

| Line | Price per month | Rule |
|---|---|---|
| RAM | 20.000đ per 128 MiB | From 512 MiB. 1 vCPU per GiB. Above 2,5 GiB it is sold only while the machine has room, so email hello@embra.cloud first |
| Disk | 10.000đ per GB | From 1 GB. The console sells at most 50 GB per workspace; for more, email hello@embra.cloud. 1 GB = 1 GiB |
| **Bảo hiểm dữ liệu** (Data insurance) | 99.000đ | Once per billing account, even with several pool workspaces. Charged only while at least one pool workspace is running |

Each line is rounded down to 1.000đ. Price list and calculator: [embra.cloud/bang-gia](https://embra.cloud/bang-gia/) (Vietnamese).

## How the pool is split

| Part | Taken from the pool |
|---|---|
| Production app | RAM by the app's size. Each worker takes another share of that size. Cron does not count |
| Staging, previews | Pool RAM, no separate charge |
| New Postgres | 1.5 GB disk |
| Each bucket | 512 MiB disk |

- A deploy that does not make an app take more of the pool is always accepted, including a hotfix or rollback while the pool is over its limit.
- If the pool is too small, lower another app's size in **Cài đặt** (Settings) → **"Tài nguyên"** (Resources), or increase the pool.
- A running Postgres can grow RAM and disk within the free part of the pool without a restart: [Resizing a database](/en/huong-dan/database/#resizing-a-database). It cannot shrink yet.

## Limits

| Item | Max | When exceeded |
|---|---|---|
| Workers | 2 | No deploy plan can be created |
| Cron | 5 | No deploy plan can be created |
| Custom domains | 5 | Adding a domain is refused |
| PR previews | 1 | New PRs get no preview |
| Bucket size | The disk given to the bucket | The app gets an S3 error when writing over it |

- Console, CLI or API actions over the limits above are refused with [`QUOTA_EXCEEDED`](/en/loi/#quota_exceeded), and the message names which limit it hit. Embra refuses before doing anything, so running apps and data are not affected.
- Domains are counted across all environments of the workspace, and `shop.vn` and `www.shop.vn` are two domains.
- Plans still limit the **number of databases for production apps**. If you go over, the action is refused with `QUOTA_EXCEEDED`, and the message gives the limit.
- Trial plan: see [The trial](/en/huong-dan/tai-khoan-va-goi/#the-trial).

## How invoices are computed

| Rule | Detail |
|---|---|
| Lines | RAM, disk, data insurance, one line each. Total = sum of the lines |
| Billing period | Starts on the day the pool takes effect (the day the money arrives), repeats on that day every month |
| Monthly payment | Invoice created on the first day of the period, due in 7 days |
| Prepaying | Pool plans have no 3, 6 or 12-month prepay yet |
| Promo credit | Taken off first, up to the pool part, never off the data insurance fee |

To see invoices, open the account menu → **"Thanh toán"** (Billing) → **"Hoá đơn"** (Invoices), then open **"Chi tiết"** (Details) to see each line.

### Example: first month of Khởi đầu

| Line | Calculation | Amount |
|---|---|---|
| RAM 768 MiB | 6 × 20.000đ | 120.000đ |
| Disk 3 GB | 3 × 10.000đ | 30.000đ |
| Data insurance | | 99.000đ |
| **Total** | | **249.000đ** |

The pool takes effect when 249.000đ reaches Embra's account. From then on the workspace has no trial deadline; app and data stay as they are.

### Example: increasing the pool mid-period

Period 01/12–31/12/2026 (31 days). On 17/12, the Owner adds 256 MiB RAM (2 × 20.000đ = 40.000đ per month).

| Step | Calculation | Result |
|---|---|---|
| Days left, counting today | 17/12 through 31/12 | 15 days |
| Prorated | 40.000 × 15 / 31 | 19.354đ |
| **Pay now** | rounded down to 1.000đ | **19.000đ** |
| Remainder | | 354đ, added to the next period's invoice |

The pool grows when the 19.000đ arrives. If you lower it by 256 MiB again the same day, the unused part counts from tomorrow: 40.000 × 14 / 31, rounded up to 18.065đ into your balance.

## Increasing and lowering the pool

Only the **Owner** can change the pool, under **"Thanh toán"** (Billing) → **"Pool của workspace"** (Workspace pool) → **"Đổi pool"** (Change pool). The console shows the amount before you confirm.

| | **"Tăng pool"** (Increase pool) | **"Giảm pool"** (Lower pool) |
|---|---|---|
| Takes effect | Once fully paid. Balance is used first | Immediately |
| Money | Daily-prorated part from today to the end of the period, rounded down to 1.000đ | Unused part from tomorrow to the end of the period, rounded up, into your balance |
| Refused when | The machine has no room ([`CAPACITY_UNAVAILABLE`](/en/loi/#capacity_unavailable)); money that already arrived goes to your balance | The new pool is smaller than the size given to apps and Postgres |

- Embra can't increase and lower at the same time, so change one thing after the other.
- The transfer code of an increase order works until the end of the period. Money arriving later or not enough goes to your balance; the pool does not change.
- An overdue invoice does not block increasing or lowering the pool.
- The size of an existing Postgres cannot shrink.

## How to pay

Embra only accepts **bank transfer via VietQR**, and you don't need a credit card. Each invoice has a QR code, the amount and the transfer note.

If you overpay, lower the pool or delete the workspace mid-period, that money becomes **credit** (balance) and is taken off the next invoice automatically. To get credit back by bank transfer, email hello@embra.cloud.

## If you pay late

:::caution[Suspension after 14 days overdue]
If an invoice is 14 days overdue, Embra may suspend the workspace after at least 3 working days' notice by email. While suspended: apps stop, the workspace is read-only and cannot be exported; data and backups are kept. The workspace reopens once Embra receives the full amount. Details in the [Terms, sections 4 and 7](https://embra.cloud/terms/#goi) (Vietnamese).
:::

## See also

- [Account, trial and payment](/en/huong-dan/tai-khoan-va-goi/)
- [Inviting members and working with an agency](/en/workspace/thanh-vien-va-agency/)
- [`QUOTA_EXCEEDED`](/en/loi/#quota_exceeded)
- [Pricing](https://embra.cloud/bang-gia/) and [Terms](https://embra.cloud/terms/) (Vietnamese)
