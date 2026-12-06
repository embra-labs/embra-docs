---
title: Account, trial and payment
description: Sign in, the 7-day trial, choose a pool plan, pay by VietQR.
sidebar:
  order: 1
---

## Signing in

Open the console and click **"Đăng nhập bằng GitHub"** (sign in with GitHub). On your first sign-in, Embra creates a **trial workspace** named after your GitHub account, and you are its Owner.

| Rule | Detail |
|---|---|
| GitHub account age | At least **30 days**. Newer account: email your GitHub username to hello@embra.cloud to have it let in individually |
| Trials | The number of new trials per day is limited |
| **"Đăng nhập bằng Google"** (sign in with Google) | Only for people invited to an existing workspace. Google sign-in never creates a trial workspace |
| GitHub email with a pending invite | You go straight into that workspace and do **not** get a trial |

Seeing **"Chưa vào được Embra"** (you can't sign in yet)? Three possible reasons:

- You signed in with a Google email nobody invited. Ask an Owner to invite that exact email.
- Your GitHub account is younger than 30 days.
- Today's trials are used up. Try again tomorrow.

For help, email hello@embra.cloud.

## The trial

| Item | Trial |
|---|---|
| Length | 7 days |
| How many | **Once per account** |
| App | 1 project, 1 environment (production) |
| Postgres | 1 |
| Custom domains, PR previews, cron | Not included |

The **"Dùng thử · xoá sau N ngày"** banner (trial, deleted in N days) tells you how many days are left.

:::caution[After 7 days everything is deleted]
When the trial expires, every action is refused, including viewing. After that **the whole workspace is deleted**, including the app, database and backups. If you haven't chosen a plan, there is no grace period. If you chose a plan before the trial ended, Embra keeps the workspace **72 more hours** while it waits for the transfer, and the Owner still sees the transfer code and QR on the expired screen.

To keep your app, **choose a plan and pay before the trial ends**. Embra warns you 24 hours before. If you only need your data, export it under **Cài đặt → Dữ liệu → Export** (settings, data, export) before the deadline.
:::

## After your workspace is deleted

When every workspace you had is deleted (you deleted it, or the trial ended and was cleaned up), your next sign-in opens a workspace with **"Chưa có gói"** (no plan), and you are its Owner. Embra does not give a second trial.

- A workspace with no plan cannot create projects, environments or forks: error [`PLAN_REQUIRED`](/en/loi/#plan_required).
- Choose a plan and pay as described below. Once the money arrives the plan is active and you can create a project.
- Data of a deleted workspace can't be restored.

## Choosing a plan and paying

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

## Changing the pool after paying

Open **"Thanh toán"** (billing) → **"Pool của workspace"** (workspace pool) → **"Đổi pool"** (change pool), adjust RAM or disk, then click **"Tăng pool"** (increase pool) or **"Giảm pool"** (lower pool). The console shows the amount before you confirm.

- **Increase:** you pay the daily-prorated part from today to the end of the period. The pool grows when the money arrives, and if your balance covers it, it grows at once.
- **Lower:** applies immediately, and the unused part is added to your balance.

Rules and worked amounts: [Increasing and lowering the pool](/en/huong-dan/goi-gioi-han-va-hoa-don/#increasing-and-lowering-the-pool). Full rules: [Terms, section 4](https://embra.cloud/terms/#goi) (Vietnamese).
