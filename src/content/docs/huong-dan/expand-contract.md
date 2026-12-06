---
title: Đổi tên hoặc xoá cột không downtime
description: Expand/contract - tách một thay đổi schema phá vỡ code cũ thành 3 lần deploy để app không lỗi và luôn rollback được.
sidebar:
  order: 6
---

Ngay sau khi migration chạy xong, **code cũ vẫn đang phục vụ trên schema mới** cho tới khi code mới qua health check. Nếu health check fail thì code cũ ở lại trên schema mới. Ngoài ra, sau khi migration đã chạy thì Embra chặn rollback code về bản trước ([`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible)).

Vì vậy mỗi migration phải chạy được với **cả code cũ lẫn code mới**. `DROP COLUMN` hoặc đổi tên cột trong một lần deploy thì không đạt điều đó, vì code cũ vẫn đọc cột cũ. Bạn tách thay đổi làm 3 lần deploy.

## Đổi tên cột: `orders.note` → `orders.comment`

| Deploy | Migration | Code |
|---|---|---|
| 1. Expand | `ALTER TABLE orders ADD COLUMN comment text;` | Ghi **cả hai** cột, đọc `comment` rồi fallback `note` |
| 2. Backfill | `UPDATE orders SET comment = note WHERE comment IS NULL;` | Giữ nguyên |
| 3. Contract | `ALTER TABLE orders DROP COLUMN note;` | Chỉ dùng `comment` |

- Chỉ push deploy 3 khi deploy 2 đã `healthy` và không còn code nào đọc `note`.
- Với bảng lớn, chia `UPDATE` theo khoảng id thành nhiều file để tránh giữ lock lâu ([`MIGRATION_LOCK_TIMEOUT`](/loi/#migration_lock_timeout)).

## Xoá cột

| Deploy | Migration | Code |
|---|---|---|
| 1 | Không có | Bỏ mọi chỗ đọc và ghi cột |
| 2 | `ALTER TABLE … DROP COLUMN …;` | Giữ nguyên |

Nếu cột là `NOT NULL` và không có `DEFAULT`, deploy 1 cần thêm migration `ALTER TABLE … ALTER COLUMN … DROP NOT NULL;` để code mới insert được mà không ghi cột đó.

## Approve

- `UPDATE`, `DROP COLUMN` và `DROP NOT NULL` thuộc nhóm **đổi hoặc xoá data**: cần approve **cả ở staging**.
- Nếu rehearsal thấy sẽ mất data ([`MIGRATION_DATA_LOSS`](/loi/#migration_data_loss)), người duyệt gõ thêm `CONFIRM_MIGRATION` trên web.
- Nếu bạn cần giữ data của cột, export trước deploy contract, vì sau migration bạn không restore về mốc trước đó được.

## Xem thêm

- [Chạy migration an toàn](/huong-dan/migration-an-toan/)
- [Database và migration](/huong-dan/database-va-migration/)
- [Duyệt production](/huong-dan/staging-production-va-duyet/)
