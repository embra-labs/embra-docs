---
title: Secrets
description: Set API keys, passwords and config for your app; when the app picks up new values.
sidebar:
  order: 5
---

A secret is a value the app needs at runtime but that shouldn't live in your code or repo, for example an API key, JWT key, S3 credentials or SMTP password. You set it in the console, and Embra passes it to the app as an env var.

## Setting a secret

1. Open the environment's **Cài đặt → Secrets** (settings, secrets).
2. Enter **Tên secret** (name) and **Giá trị secret** (value) → **"Lưu secret"** (save).
3. Click **"Deploy"** on the overview page, or push code, so the app receives the secret. Production still waits for an Owner or Admin to approve, as with every deploy.

The app reads each secret from an **env var of the same name**: secret `JWT_SECRET` is `process.env.JWT_SECRET`, `os.environ["JWT_SECRET"]`…

:::note[Secrets reach the app on the next build]
Saving a secret does not restart the app, so a new secret or value only reaches the app on the next build + deploy. After saving, you need to deploy once. The approver sees in the plan which secrets were added, removed or re-versioned, and never sees the values.
:::

## Rules

| Rule | Detail |
|---|---|
| Name | Uppercase letters, digits, `_`, starts with an uppercase letter, at most 64 characters. For example `S3_BUCKET`, `SMTP_PASSWORD` |
| Reserved for Embra | `DATABASE_URL` and names starting with `EMBRA_` |
| Value | At most 64 KiB |
| Reading a value back | **Not possible**, not even for the Owner. Only the name and version are shown |
| Embra bucket | The `S3_*` variables Embra sets override secrets with the same names |

Non-secret config (shop name, public URL, `TZ=Asia/Ho_Chi_Minh` so the app prints Vietnam time) goes here too. `[build] env` in `embra.toml` is only used during the build and never reaches the app. See [Environment variables](/en/huong-dan/bien-moi-truong/).

## Changing or removing a secret

- **Change the value:** save again under the same name. Embra creates a new version, and from the next build the app uses the newest one.
- **Remove:** click **"Thu hồi"** (revoke) on the newest version. From the next build, that secret is gone from the app. Embra does **not** fall back to an older version, so if the app still needs the secret you must save a new value.
- **Delete the whole secret:** click the delete button (**"Xoá {name}"**) on the secret's row → **"Xác nhận xoá"** (confirm delete), or **"Giữ secret"** (keep secret) to cancel. Embra revokes every version at once, deletes the value and hides the name from the list. Setting the same name again creates the next version.
- Each release that was deployed earlier keeps exactly the secret version it used. So when you revoke a version or delete the secret, releases that use it can no longer be redeployed or rolled back ([`SECRET_REVOKED`](/en/loi/#secret_revoked)).
- A running app keeps the value in memory until its next start. That start fails with `SECRET_REVOKED`.

To see who can set secrets and view their names, read [Members and permissions](/en/workspace/phan-quyen/). AI agents cannot set secrets.
