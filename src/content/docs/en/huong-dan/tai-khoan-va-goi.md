---
title: Account, free plan and payment
description: Sign in, the free plan and its limits, top up by VietQR, the old pool plans.
sidebar:
  order: 1
---

## Signing in

Open the [console](https://console.embra.cloud/) and click **"Đăng nhập bằng GitHub"** (sign in with GitHub). On your first sign-in, Embra creates a workspace on the [free plan](#the-free-plan), and you are its Owner.

| Rule | Detail |
|---|---|
| GitHub account age | At least **30 days**. Newer account: email your GitHub username to hello@embra.cloud to have it let in individually |
| Free places | New workspaces per day and free apps in total are limited |
| **"Đăng nhập bằng Google"** (sign in with Google) | Only for people invited to an existing workspace. Google sign-in never creates a free workspace. A Google account with no workspace left can open a new one, billed on usage from the start |
| GitHub email with a pending invite | You go straight into that workspace and do **not** get a free workspace |

Seeing **"Chưa vào được Embra"** (you can't sign in yet)? Three possible reasons:

- You signed in with a Google email nobody invited. Ask an Owner to invite that exact email.
- Your GitHub account is younger than 30 days.
- Today's free places are used up. Try again tomorrow.

For help, email hello@embra.cloud.

## The free plan

The plan doesn't expire and needs no card.

| Item | Limit |
|---|---|
| Apps | 3, each with up to 512 MB of RAM |
| Postgres | 1 database per app, 500 MB each |
| Supabase-kind database | 1 of the 3 apps. See [Move a Supabase app to Embra](/en/chuyen-nha/tu-supabase/) |
| Running hours | 500 a month, shared by all apps. Sleeping time doesn't count |
| Bandwidth | 5 GB a month, shared |
| Auto-sleep | After 5 minutes without a request; can't be turned off. See [Auto-sleep](/en/huong-dan/tu-ngu/) |
| Custom domains, PR previews, workers, cron | Not included |

Your usage is under the account menu → **"Thanh toán"** (billing).

### When you reach a limit

- **Running hours or bandwidth:** apps pause until the start of next month, then run again by themselves. Data and backups stay, and you can still export. Embra emails you at 80% and when apps pause.
- **A database over 500 MB:** it becomes read-only. The app can read, but writes fail with `cannot execute … in a read-only transaction`. On a Supabase-kind database, writes through REST get a 405 with that message, while sign-in, file uploads and Realtime keep working. See [Clean the database](#clean-the-database) for how to write again. Embra measures the size every 5 minutes.

### Clean the database

When you delete rows, Postgres keeps the space inside the table, so the size does not drop right away. The table has to be compacted. In the console, open the database and find **Storage**:

1. Press **Allow writes for 60 min** if the database is read-only.
2. Delete data from your app, or with a migration.
3. Press **Clean database**. Embra compacts each table with `VACUUM FULL`. A table is locked while it is compacted, so reads and writes of that table wait. In our test, a 565 MB database with 90% of its largest table deleted took 2 minutes and came down to 73 MB.

Once the size is below 500 MB, the database takes writes as usual. If it is still over the limit after 60 minutes, it becomes read-only again.

Each environment allows 6 presses in 24 hours, both buttons together. A table locked by an open transaction is skipped and reported, and you can clean again later.

### Moving to paid

[Top up](#topping-up-with-vietqr) once and the workspace moves to [usage pricing](/en/huong-dan/goi-gioi-han-va-hoa-don/) from that day. Apps and data stay; paused apps run again within minutes. Until you top up, Embra charges nothing.

## The trial

For workspaces created before the free plan existed.

| Item | Trial |
|---|---|
| Length | 14 days |
| How many | **Once per account** |
| App | 1 project, 1 environment (production) |
| Postgres | 1 |
| Custom domains, PR previews, cron | Not included |

The **"Dùng thử tới DD/MM · sau đó tính theo usage"** banner (trial until DD/MM, then usage pricing) shows when the trial ends.

What happens after 14 days depends on whether you have ever topped up.

### You topped up at least once

The workspace keeps running and switches to [usage pricing](/en/huong-dan/goi-gioi-han-va-hoa-don/). App and data stay as they are; Embra deletes nothing. The first billing cycle starts on the day the trial ends.

- Embra emails you 72 hours before: "Dùng thử của <workspace> hết ngày DD/MM — sau đó tính theo usage" (your trial ends on DD/MM, then usage pricing).
- To avoid charges, delete the workspace before that date. If you only need your data, export it under **Cài đặt → Dữ liệu → Export** (settings, data, export).

### You never topped up

The workspace is paused. Embra charges nothing and issues no invoice.

- Embra emails you at least 7 days before the pause. If the email could not be sent, the workspace is not paused.
- While paused, the app stops and can't be reached from the Internet. The database and backups keep running, and data is kept for 30 days.
- During those 30 days you can do three things: [top up](#topping-up-with-vietqr), export data, or delete the workspace.
- Top up and the app runs again within about 10 minutes. Embra bills usage from the day you top up, not for the paused days.
- If you haven't topped up after 30 days, Embra deletes the workspace and all its data.
- A workspace created before 08/12/2026 still has a 7-day trial under [Terms, section 3](https://embra.cloud/terms/#dung-thu) (Vietnamese).

## A new workspace after an old one ended

If you had a workspace and it ended (you deleted it, or an old plan expired), a new workspace does not get a second trial. It starts directly on usage pricing and reuses your usage account if you have one. The billing cycle starts on the day you open it.

- If your old workspace was paused because the trial ended without a top-up, the new workspace is paused right away too, until you top up.

- Data of a deleted workspace can't be restored.

## Topping up with VietQR

Only the **Owner** can top up, and only in the browser. Embra accepts bank transfer; you don't need a card.

1. Open the account menu → **"Thanh toán"** (Billing).
2. On the **"Dự kiến tháng này"** (estimate this month) card, click **"Nạp tiền"** (top up). If the workspace is paused because the trial ended, the card is called **"Số dư"** (Balance).
3. Pick a quick amount **"Nạp {amount}"**, or type it in **"Số tiền (₫)"** (amount). The console states the range: 100.000 ₫ to 500.000.000 ₫.
4. Click **"Tạo mã QR"** (create QR code).
5. Scan the code with your banking app, or transfer by hand with exactly the **amount** and **transfer note** shown (each has a **"Chép"** copy button).
6. Wait for the console to show **"Đã nhận tiền"** (money received), then click **"Đóng"** (close).

- Embra usually confirms automatically in under a minute, and the money goes to your balance. If the system can't confirm automatically, the Embra team confirms by hand during working hours.
- At the end of each cycle Embra deducts the invoice from your balance. When the balance is low or empty Embra emails you, and nothing stops mid-cycle. Details: [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/#low-balance-and-late-payment).
- To get unused balance back by bank transfer, email hello@embra.cloud.
- Admins can see billing but cannot top up. See [Members and permissions](/en/workspace/phan-quyen/).

## Old pool plans

Workspaces already paying on a pool plan choose and change plans as below. Pool plans are not sold to new accounts.

### Choosing a plan and paying

Only the **Owner** can choose a plan, and only in the browser.

1. Click **"Chọn gói"** (choose a plan) on the trial banner, or open the account menu → **"Thanh toán"** (billing).
2. In the **"Gói pool"** (pool plan) card, choose a **"Mức gợi ý"** (suggested size: **Khởi đầu**, **Tăng trưởng**), or set RAM and disk under **"Tự chọn RAM và disk"** (choose your own RAM and disk). The console shows each price line and the **"Tổng"** (total). Prices and limits: [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/).
3. Click **"Chọn gói pool này"** (choose this pool plan).
4. In the **"Xác nhận gói pool"** (confirm pool plan) box, optionally enter the person or company name for the invoice. Embra is not yet a registered company, so it cannot issue VAT invoices.
5. Click **"Xác nhận và lấy mã VietQR"** (confirm and get the VietQR code).
6. Scan the code with your banking app, or transfer by hand with exactly the **amount** and **transfer note** shown (each has a **"Chép"** copy button).

![The Gói pool card: Khởi đầu, Tăng trưởng and Lớn presets, RAM and disk steppers, each price line and the total](../../../../assets/screens/tai-khoan-chon-goi.png)

- The pool takes effect when Embra receives the full amount. From then on the workspace has no trial deadline, and the app and data stay as they are.
- If the machine is full when the money arrives, the money sits in your balance and Embra retries. See [`CAPACITY_UNAVAILABLE`](/en/loi/#capacity_unavailable).
- If the system can't confirm the payment automatically, the Embra team confirms it by hand during working hours.
- Invoice status is under **"Hoá đơn"** (invoices): unpaid, reconciling, paid or overdue.
- Admins can see billing but cannot choose a plan or pay. See [Members and permissions](/en/workspace/phan-quyen/).


### Changing the pool after paying

Open **"Thanh toán"** (billing) → **"Pool của workspace"** (workspace pool) → **"Đổi pool"** (change pool), adjust RAM or disk, then click **"Tăng pool"** (increase pool) or **"Giảm pool"** (lower pool). The console shows the amount before you confirm.

- **Increase:** you pay the daily-prorated part from today to the end of the period. The pool grows when the money arrives, and if your balance covers it, it grows at once.
- **Lower:** applies immediately, and the unused part is added to your balance.

Rules and worked amounts: [Increasing and lowering the pool](/en/huong-dan/goi-gioi-han-va-hoa-don/#increasing-and-lowering-the-pool). Full rules: [Terms, section 4](https://embra.cloud/terms/#goi) (Vietnamese).
