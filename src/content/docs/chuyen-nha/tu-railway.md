---
title: Chuyển từ Railway sang Embra
description: Đổi railway.json hoặc railway.toml sang embra.toml, lấy dump Postgres từ Railway, rồi làm các bước chuyển chung.
sidebar:
  order: 1
---

Trang này chỉ bạn đổi config Railway sang `embra.toml`, rồi lấy dump Postgres ra. Mấy bước còn lại chuyển từ đâu qua cũng giống nhau, nên bạn làm theo [Chuyển app có sẵn](/huong-dan/chuyen-app-co-san/).

## Config Railway → Embra

| Railway (`railway.json`, `railway.toml`) | Embra | Ghi chú |
|---|---|---|
| `build.builder` (`RAILPACK` hoặc `DOCKERFILE`) | `[build] builder` (`"railpack"` hoặc `"dockerfile"`) | Bỏ trống thì Embra tự chọn: có `Dockerfile` thì dùng nó |
| `build.dockerfilePath` | `[build] dockerfile` | Tính từ `root` |
| `build.buildCommand` | Không có | Build bằng Railpack tự nhận diện hoặc `Dockerfile`. Cần lệnh riêng thì đưa vào `Dockerfile` |
| `deploy.startCommand` | `[deploy] start` | Viết dạng mảng: `["node", "dist/main.js"]` |
| `deploy.healthcheckPath` | `[deploy] health_path` | Phải trả 2xx, redirect không tính |
| `deploy.healthcheckTimeout` | `[deploy] startup_grace_seconds` | 5–300, mặc định 60 |
| `deploy.cronSchedule` | `[cron.<name>]` với `schedule` và `command` | Giờ UTC, 5 field, cách nhau ít nhất 5 phút. Gói miễn phí và dùng thử không có cron |
| Service chạy nền, không nhận HTTP | `[processes.<name>]` | Số lượng theo gói |
| `deploy.preDeployCommand` | Không có | Xem bên dưới |
| `deploy.restartPolicyType`, `deploy.restartPolicyMaxRetries`, `build.watchPatterns`, `deploy.multiRegionConfig` | Không có key tương ứng trong `embra.toml` | |
| Root directory của service (monorepo) | `root` | |
| Variables | **Cài đặt → Secrets** → **"Dán .env"** | Xem [Secret](/huong-dan/secret/) |

### Pre-deploy command

Embra không chạy lệnh nào trước khi start. Nếu `preDeployCommand` của bạn đang chạy migration (`prisma migrate deploy`, `knex migrate`…) thì bạn chuyển schema sang `migrations/NNNN_ten.sql`, vì Embra không cho app tự đổi schema, migration nào cũng phải đi qua migration gate. Xem thêm ở [Chuẩn bị app](/huong-dan/chuan-bi-app/) và [Chạy migration an toàn](/huong-dan/migration-an-toan/).

Còn mấy lệnh khác (seed, warm cache) thì bạn đưa vào code app để chạy lúc start. Nhớ viết sao cho chạy lại nhiều lần cũng không hỏng, vì mỗi lần deploy là app start lại.

### Variables

- `DATABASE_URL` và biến reference tới service Postgres (kiểu `${{Postgres.DATABASE_URL}}`) thì bạn bỏ đi, vì có `database = true` là Embra tự đặt `DATABASE_URL` rồi.
- Biến `RAILWAY_*` sang Embra không còn nữa, nên bạn kiểm xem app có đang đọc biến nào không.

## Lấy dump Postgres từ Railway

1. Mở service Postgres → **Settings → Networking** → thêm **Public Access**. Railway sẽ tạo TCP Proxy và biến `DATABASE_PUBLIC_URL`. TCP Proxy này có tính phí Network Egress.
2. Chạy trên máy của bạn, thay `<DATABASE_PUBLIC_URL>` bằng giá trị biến đó:

   ```sh
   pg_dump --data-only --no-owner --no-acl -n public -d "<DATABASE_PUBLIC_URL>" | gzip > data.sql.gz
   ```

3. Import theo [Nhập dữ liệu Postgres](/huong-dan/chuyen-app-co-san/#nhập-dữ-liệu-postgres). Import xong thì bạn nhớ tắt Public Access, không thì TCP Proxy vẫn tính phí tiếp.

## Làm tiếp

Các bước còn lại (schema, secret, import, domain) nằm ở [Chuyển app có sẵn sang Embra](/huong-dan/chuyen-app-co-san/). Nếu database của bạn có dùng extension, trigger, function hay view thì nên đọc [phần này](/huong-dan/chuyen-app-co-san/#database-có-extension-trigger-function-view) trước, vì có vài câu trong file `pg_dump` phải sửa.
