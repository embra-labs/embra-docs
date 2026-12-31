---
title: Database và migration
description: Viết migration để qua migration gate - quy tắc file, Prisma, Embra phân loại câu lệnh thế nào, khi có sự cố.
sidebar:
  order: 4
---

Bật Postgres, quyền của app, backup: xem [Database](/huong-dan/database/). Quy trình một migration production từ đầu tới cuối: [Chạy migration an toàn](/huong-dan/migration-an-toan/).

## Viết migration

Mỗi thay đổi schema là một file SQL trong thư mục `migrations/` (đổi bằng `[deploy] migrations` trong `embra.toml`; `embra plan` đọc `migrations_dir` trong `embra.json`):

```
migrations/
  0001_init.sql
  0002_add_orders_status.sql
  0003_index_orders_created_at.sql
```

- Đặt tên file theo mẫu **`NNNN_ten.sql`** (4 chữ số) hoặc **`YYYYMMDDHHMMSS_ten.sql`** (14 chữ số, kiểu Supabase), phần tên gồm chữ thường, số hoặc `_`. Cả thư mục dùng một kiểu. File `.sql` sai tên thì build fail, và lỗi có ghi tên file đó.
- File chạy theo thứ tự tên. Embra chỉ đọc file nằm ngay trong thư mục, không đọc thư mục con.
- **Không sửa file đã chạy.** Muốn đổi tiếp thì thêm một file mới có số lớn hơn.
- Mỗi file chạy trong một transaction, nên đừng viết `BEGIN` hay `COMMIT`.
- Mỗi file tối đa 256 KiB; mỗi lần deploy tối đa 100 file, tổng 2 MiB.

### Dùng Prisma

Prisma lưu migration dạng `prisma/migrations/<thời gian>_<tên>/migration.sql`, mà Embra không đọc được. Bạn bỏ `prisma migrate deploy` khỏi start command (vẫn giữ `prisma generate` lúc build), rồi chọn một trong hai cách:

- **Repo đã có migration Prisma:** copy sang thư mục phẳng, giữ nguyên số thời gian của Prisma. Sau mỗi `prisma migrate dev`, chạy lại rồi commit.
- **Viết từng file:** sinh SQL bằng `prisma migrate diff … --script > migrations/0002_ten.sql`, đọc lại rồi commit.

<details>
<summary>Script copy migration Prisma</summary>

```sh
mkdir -p migrations
for d in prisma/migrations/*/; do
  [ -f "$d/migration.sql" ] || continue
  name=$(basename "$d" | tr 'A-Z-' 'a-z_' | tr -cd 'a-z0-9_')
  cp "$d/migration.sql" "migrations/$name.sql"
done
```

`prisma/migrations/20261027120000_init/migration.sql` thành `migrations/20261027120000_init.sql`.

Nếu environment đã chạy migration tên 4 chữ số (`0001_init.sql`) thì bạn giữ kiểu 4 chữ số và đánh số tiếp, vì không trộn được hai kiểu và cũng không đổi tên file đã chạy.

</details>

Dockerfile dựa trên Alpine cần thêm `RUN apk add --no-cache openssl` thì Prisma mới chạy được. Lúc build, network tải được package này.

## Embra kiểm migration thế nào

Mỗi plan có migration được **rehearsal trên snapshot** trước khi chạy thật, nên nếu rehearsal fail thì production chưa bị đụng tới. Embra xếp mỗi câu lệnh vào một loại, nặng dần từ trên xuống. Plan ghi loại nặng nhất trong các file:

| Loại | Nhóm | Ví dụ | Cần approve |
|---|---|---|---|
| A | Rủi ro thấp | `CREATE TABLE`, `ADD COLUMN` cho phép null, `DROP INDEX`, `CREATE TYPE … AS ENUM`, `CREATE SEQUENCE`, `CREATE SCHEMA` | Chỉ ở production |
| C | Lock bảng lâu | `CREATE INDEX` (không `CONCURRENTLY`), `ALTER COLUMN TYPE`, `SET NOT NULL`, thêm foreign key | Chỉ ở production |
| D | Không chạy trong transaction | `CREATE INDEX CONCURRENTLY`: phải là câu lệnh duy nhất trong file | Chỉ ở production |
| B | Đổi hoặc xoá data | `DROP TABLE`, `DROP COLUMN`, đổi tên bảng hoặc cột, reset hoặc đổi tên sequence, `UPDATE`, `DELETE`, `INSERT` | Luôn cần, kể cả staging |
| P | Có code chạy trong database | function, procedure, trigger, view, materialized view, khối `DO` | Luôn cần, kể cả staging |
| E, F | **Chưa hỗ trợ** | `CREATE TEMP SEQUENCE`, `CREATE DOMAIN`, `CREATE TYPE … AS (…)`, `CREATE SCHEMA … AUTHORIZATION`, `COPY`, `BEGIN`/`COMMIT`, function viết bằng ngôn ngữ ngoài `sql` và `plpgsql` | Bị từ chối |

Production **luôn** cần Owner hoặc Admin approve, kể cả khi không có migration. Nếu migration có thể làm mất data thì người duyệt phải gõ thêm `CONFIRM_MIGRATION`.

### Function, trigger, view

Embra chạy thử cả đoạn code này trên snapshot rồi đếm số dòng bị xoá, nên một khối `DO` có `DELETE` bên trong cũng hiện số dòng mất ở trang duyệt. Người duyệt vẫn phải đọc SQL, vì lần chạy thử chỉ cho thấy những gì xảy ra với data lúc đó.

- Function `SECURITY DEFINER` thì nên thêm `SET search_path = ''` và ghi đủ schema (`public.orders`). Thiếu dòng này thì trang duyệt có cảnh báo.
- `CREATE POLICY` thuộc nhóm rủi ro thấp. Bật RLS trên bảng thuộc nhóm đổi data, vì app có thể không đọc được dòng nào nếu thiếu policy.
- `GRANT` chỉ nhận role của app là `app_runtime`, thêm `anon`, `authenticated`, `service_role` với [database Supabase](/chuyen-nha/tu-supabase/). `GRANT … TO PUBLIC` hay role khác thì bị từ chối.

### Extension

Viết thẳng vào migration, Embra cài giúp trước khi chạy file:

```sql
CREATE EXTENSION IF NOT EXISTS citext;
```

| Extension | Dùng được |
|---|---|
| `citext`, `pg_trgm`, `pgcrypto`, `unaccent`, `uuid-ossp` | Có |
| `vector` (pgvector) | Chưa. Migration có `vector` sẽ fail ở bước rehearsal |
| Extension khác (PostGIS…) | Chưa. Cần thì email hello@embra.cloud kèm tên extension |

- Phải có `IF NOT EXISTS`.
- Embra cài vào schema `extensions` và đã đặt sẵn `search_path`, nên code gọi `uuid_generate_v4()` hay dùng kiểu `citext` như bình thường. Muốn ghi rõ schema thì dùng `WITH SCHEMA extensions`. Đừng ghi `WITH SCHEMA public`, `VERSION` hay `CASCADE`.
- Không cần `DROP EXTENSION`. Để nguyên extension không ảnh hưởng gì tới app.

## Khi có sự cố

| Tình huống | Làm gì |
|---|---|
| Rehearsal fail (`MIGRATION_REHEARSAL_FAILED`) | Sửa file migration, push lại |
| Migration đã chạy nhưng app mới lỗi | Code cũ tiếp tục chạy trên schema mới. Sửa code cho tương thích rồi deploy lại |
| Cần đổi tên hoặc xoá cột | Tách làm nhiều lần deploy: [Đổi tên hoặc xoá cột không downtime](/huong-dan/expand-contract/) |
| Environment hiện **"Cần xác minh dữ liệu"** ([`MIGRATION_UNKNOWN`](/loi/#migration_unknown)) | Embra không chắc migration chạy xong chưa nên dừng mọi thay đổi, không tự retry. Gửi email hello@embra.cloud |

<a id="backup-và-khôi-phục"></a>

## Backup và restore

Đã chuyển sang [Database](/huong-dan/database/#backup) và [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database).
