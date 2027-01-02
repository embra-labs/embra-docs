---
title: Backups and restore checks
description: What Embra backs up, how often it test-restores, how to read the backup status in the console, and the offsite lock nobody can delete.
sidebar:
  order: 10
---

## Database backups

Every environment with Postgres is backed up automatically; nothing to turn on.

| Item | Detail |
|---|---|
| Continuous | Every change is recorded (WAL) and pushed to the backup at least once a minute |
| Full backups | Every 7 days; the 2 most recent are kept |
| Restorable range | From the oldest full backup kept up to about 1–2 minutes ago (database with no new writes: up to now). New database: starts at the first full backup. Database older than 2 weeks: 7 to 14 days long, depending on when the latest full backup ran |
| Where | On the server, on a separate disk from the database, plus a copy on Cloudfly object storage in Hanoi (synced about every minute) |
| Restore tests | Paid plans: **every day** Embra rebuilds the database on an isolated copy (snapshot + WAL), checks data integrity (databases up to 10 GiB) and measures the recovery time (RTO); **every week** it test-restores the offsite copy. Free plan and trial: every 7 and 30 days. The result shows under **Backup** in the status band at the top of the environment page |
| Backup checks | Every hour Embra checks that the WAL in the backup has no gap, every day it compares the files with the offsite copy, and after each full backup it verifies the checksum of the whole backup |

| Console shows | Meaning |
|---|---|
| **"Restore thử đạt"** (restore test passed) | The latest restore test succeeded |
| **"Chưa restore thử"** (not restore-tested) | New database, first restore test not run yet |
| **"Restore thử thiếu dữ liệu"** (restore test came up short) | The backup is missing a stretch ([`BACKUP_WAL_GAP`](/en/loi/#backup_wal_gap)) |
| **"Restore thử fail"** (restore test failed) | The backup could not be rebuilt. Don't rely on the restore range; email hello@embra.cloud |
| **"Dữ liệu có trang hỏng"** (damaged pages) | The restore test rebuilt the database, but the integrity check found damaged pages in the original database ([`BACKUP_DATA_CORRUPT`](/en/loi/#backup_data_corrupt)). Don't restore over it; email hello@embra.cloud |
| **"Kho backup thiếu dữ liệu"** (backup missing data) | The latest restore test passed, but the backup is missing WAL, has damaged metadata, or the offsite copy is missing files, so some points in time cannot be restored yet. The Embra team has been alerted |

Details: **Kiến trúc** (architecture) → click the database → **Kiểm restore** (restore checks). It shows the latest restore test and its RTO, each backup check, the checks of the last 30 days, and **Kiểm ngay** (check now) for Owner, Admin and Developer.

## Restore range

The range comes from **"Mốc sớm nhất"** (earliest point) to **"Mốc mới nhất"** (latest point) in the restore dialog; how to restore is in [Rollback and restoring backups](/en/huong-dan/rollback-va-khoi-phuc/#restoring-the-database-to-a-point-in-time).

- Database not written to since the last backup: **"Mốc mới nhất"** is the current time, not the time of the last backup.
- The dialog shows **"Chưa có database"** (no database yet) when the environment has no Postgres, and **"Chờ backup đầu tiên"** (waiting for the first backup) when the first full backup and WAL are not done yet. For **"Chờ backup đầu tiên"** you only need to wait; there is nothing to do.

## Offsite backup lock

On paid plans, the copy on Cloudfly is locked with S3 Object Lock (COMPLIANCE mode). While it is locked, **nobody can delete it, not even Embra**, and having the Cloudfly account key or root on the server doesn't help.

| Item | Detail |
|---|---|
| Lock length | 3 to 4 days, extended continuously: when less than 3 days are left Embra moves it back to 4 days (checked every 10 minutes) |
| Lock checks | Every hour Embra reads the lock directly from S3; every day it tries to delete a locked copy, and S3 must refuse |
| Free plan, trial | Not locked |
| Deleting an environment | The Cloudfly copy is deleted once its lock ends, within the limit in the [privacy policy](https://embra.cloud/privacy/#xoa-env) |

The lock line under **Kiểm restore** (restore checks):

| Console shows | Meaning |
|---|---|
| **"Backup offsite khoá tới &lt;date&gt;, không ai xoá được trước lúc đó, kể cả Embra"** (locked until …, nobody can delete it before then, not even Embra) | The date comes from the latest lock read on S3, not from Embra's own records |
| **"S3 từ chối lệnh xoá thử &lt;time&gt;"** (S3 refused a test delete) | The daily test delete was blocked by S3: the lock holds |
| **"Khoá backup offsite còn dưới 2 ngày"** (lock has less than 2 days left) | Lock extension is not running. The Embra team has been alerted |
| **"Backup offsite bị khoá dài bất thường, đội Embra đang kiểm"** (locked unusually long) | A lock is longer than the one Embra sets, so someone else set it |
| **"Lệnh xoá thử backup offsite không bị chặn, đội Embra đang kiểm"** (test delete not blocked) | The daily test delete was not blocked by S3 |
| **"Chưa đọc được khoá backup offsite"** (could not read the lock) | The latest lock read failed or is more than 3 hours old. It does not mean the lock is gone |
| **"Backup offsite chưa khoá (chỉ gói trả phí)"** (not locked, paid plans only) | The database is on the free plan or a trial |

CLI: `embra db insurance --env <project>/<env>` prints a `Khoá offsite: …` line; `--json` has `offsite_lock_state` (`locked`, `short`, `tampered`, `unknown`, `not_covered`) and `offsite_locked_until` under `repo`.

Backups pause while the database is stopped or the environment is blocked after an incident.

## See also

- [Rollback and restoring backups](/en/huong-dan/rollback-va-khoi-phuc/): restore to a point in time, export
- [Database](/en/huong-dan/database/)
- [System limits](/en/kien-truc/gioi-han-he-thong/)
- [Backup error codes](/en/loi/)
