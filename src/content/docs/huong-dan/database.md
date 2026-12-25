---
title: Database
description: Postgres riêng cho mỗi environment - bật, kết nối, quyền của app, backup.
sidebar:
  order: 3
---

## Bật Postgres

Thêm vào `embra.toml`:

```toml
[deploy]
database = true
```

Ở lần build đầu có dòng này, Embra dựng một Postgres riêng cho environment rồi mới deploy app, để app có sẵn `DATABASE_URL` khi khởi động. Bạn bật từ đầu hay thêm sau lần deploy đầu đều được.

| Mục | Chi tiết |
|---|---|
| Version | **PostgreSQL 18** |
| Connection string | Env var **`DATABASE_URL`**. Đừng tự đặt biến này |
| Network | Chỉ app trong cùng environment kết nối được, không mở ra internet |
| Quyền của app | Chỉ **đọc/ghi data** (SELECT, INSERT, UPDATE, DELETE), không tạo hay sửa bảng. Schema chỉ đổi qua migration |
| Dung lượng, RAM | Gói usage: trả theo disk đo thật, RAM tính theo dùng thật. Gói pool cũ: lấy từ pool, Postgres mới có 1,5 GB disk. Tăng sau được: [Đổi cỡ database](#đổi-cỡ-database) |
| Extension | `citext`, `pg_trgm`, `pgcrypto`, `unaccent`, `uuid-ossp`, bật trong migration. [Extension](/huong-dan/database-va-migration/#extension) |

:::note
Sau này nếu bạn bỏ `database = true` khỏi `embra.toml`, database đang có **không** bị gỡ hay xoá.
:::

## Đổi cỡ database

Tính năng này dành cho workspace gói usage và gói pool, ở environment production hoặc staging. Bạn cần quyền đổi cỡ (Owner, Admin hoặc Developer), vai trò khác không thấy nút.

1. Mở panel của database → khung **"Cỡ database"**.
2. Bấm **"Đổi cỡ…"**.
3. Tăng **RAM** (mỗi bước 128 MiB) và/hoặc **Disk** (mỗi bước 1 GB). Hộp thoại hiện **"RAM còn trống"** và **"Disk còn trống"** của pool.
4. Bấm **"Đổi cỡ"**.

- Bạn chỉ tăng được. Gói usage: tới trần RAM 2 GiB và disk 50 GB ([Trần RAM và disk](/huong-dan/goi-gioi-han-va-hoa-don/#trần-ram-và-disk)). Gói pool cũ: trong phần còn trống của pool, pool đầy thì tăng pool trước ([Tăng, giảm pool](/huong-dan/goi-gioi-han-va-hoa-don/#tăng-giảm-pool)).
- Đổi cỡ không khởi động lại Postgres (hộp thoại ghi **"Khởi động lại"**: **Không**).
- `shared_buffers` chỉ áp ở lần Postgres khởi động kế tiếp. Trước đó RAM cấp thêm đã có, nhưng `shared_buffers` vẫn giữ giá trị cũ.
- Embra **chưa giảm cỡ được**, cả RAM lẫn disk.
- Preview và fork giữ cỡ lúc tạo và không đổi được.

## Backup

Environment có Postgres được backup tự động, bạn không cần bật gì.

| Mục | Chi tiết |
|---|---|
| Liên tục | WAL ghi mọi thay đổi, đẩy vào backup ít nhất mỗi phút |
| Bản đầy đủ | Mỗi 7 ngày, giữ 2 bản gần nhất |
| Restore thử | Gói trả phí mỗi ngày trên snapshot cách ly, có đo RTO; mỗi tuần từ backup offsite. Chi tiết ở [Backup của database](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database) |
| Nơi lưu | Trên server, ổ đĩa riêng tách khỏi ổ chứa database, và backup offsite trên object storage của Cloudfly tại Hà Nội (sync khoảng mỗi phút) |
| Restore | Về một mốc thời gian, xem trước rồi Owner hoặc Admin approve. Không về được mốc trước một migration đã chạy |

Chi tiết backup: [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database). Restore, export: [Rollback và restore backup](/huong-dan/rollback-va-khoi-phuc/).

## Xem thêm

- [Database và migration](/huong-dan/database-va-migration/)
- [Chạy migration an toàn](/huong-dan/migration-an-toan/)
