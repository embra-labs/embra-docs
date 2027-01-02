---
title: System limits
description: Embra runs on one server, has no HA yet, and bucket files have no off-server copy. RPO, restore window, and what you should do yourself.
sidebar:
  order: 3
---

What Embra does **not** do yet, written down so you can decide what you need on top.

## Server and uptime

| Item | Today |
|---|---|
| Servers | An environment's app, Postgres, bucket and backups are on the **same server**; Postgres backups also have an off-server copy |
| HA / failover | None. If the server fails, the app is down until it is back |
| Postgres replica | None. One Postgres per environment |
| During a deploy | The new release starts and passes its health check before taking traffic; the old one serves meanwhile |

## Backup and restore

| Item | Today |
|---|---|
| RPO (data you can lose) | WAL is pushed to backup at least every minute: up to about the last 1–2 minutes of data |
| Full backup | Every 7 days, last 2 kept |
| Restore window | From the oldest kept full backup to about 1–2 minutes ago. A database running more than 2 weeks: 7 to 14 days |
| Location | Same server, a separate disk from the database, plus a copy on Cloudfly object storage in Hanoi (synced about every minute) |
| Whole server lost | The database on the server is lost; the backup copy in Hanoi remains. Rebuilding on another server is done by hand by the Embra team, with no committed time. Bucket files are lost |
| Test restore | Paid plans: every day on an isolated copy (with the measured RTO), every week from the offsite copy. Free plan and trial: every 7 and 30 days. Result under **Backup** at the top of the environment |
| Backup checks | WAL has no gap: every hour. Files compared with the offsite copy: every day. Checksum of the whole backup: after each full backup |
| Restore to before an applied migration | Not possible ([`MIGRATION_AFTER_RESTORE_POINT`](/en/loi/#migration_after_restore_point)) |

Details: [Backups and restore checks](/en/huong-dan/backup-va-kiem-khoi-phuc/). How to restore: [Rollback and restoring backups](/en/huong-dan/rollback-va-khoi-phuc/).

## Do it yourself

- If you cannot lose data, run an [export](/en/huong-dan/rollback-va-khoi-phuc/#exporting-data) regularly and keep the bundle elsewhere, because bundles are deleted from Embra after 24 hours.
- Before a migration with `DROP` or `DELETE`, export before approving, because you can't restore to a point before a migration that has run.
- If your app needs more uptime than one server gives, don't rely on Embra alone, because Embra has no HA or failover.

## When the outcome is unknown

Embra does not retry an operation whose outcome is unknown. The environment is blocked until the Embra team verifies it ([`RECOVERY_REQUIRED`](/en/loi/#recovery_required)). How long that takes depends on when the team handles it, and Embra has not published a time commitment.

## See also

- [How Embra runs your app](/en/kien-truc/cach-embra-chay-app/)
- [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/)
