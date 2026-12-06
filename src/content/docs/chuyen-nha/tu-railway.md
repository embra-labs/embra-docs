---
title: Chuyển từ Railway sang Embra
description: Đổi railway.json hoặc railway.toml sang embra.toml, lấy dump Postgres từ Railway, rồi làm các bước chuyển chung.
sidebar:
  order: 1
---

Trang này đối chiếu config Railway với `embra.toml` và hướng dẫn lấy dump Postgres. Các bước còn lại làm theo [Chuyển app có sẵn](/huong-dan/chuyen-app-co-san/).

## Config Railway → Embra

| Railway (`railway.json`, `railway.toml`) | Embra | Ghi chú |
|---|---|---|
| `build.builder` (`RAILPACK` hoặc `DOCKERFILE`) | `[build] builder` (`"railpack"` hoặc `"dockerfile"`) | Bỏ trống thì Embra tự chọn: có `Dockerfile` thì dùng nó |
| `build.dockerfilePath` | `[build] dockerfile` | Tính từ `root` |
| `build.buildCommand` | Không có | Build bằng Railpack tự nhận diện hoặc `Dockerfile`. Cần lệnh riêng thì đưa vào `Dockerfile` |
| `deploy.startCommand` | `[deploy] start` | Viết dạng mảng: `["node", "dist/main.js"]` |
| `deploy.healthcheckPath` | `[deploy] health_path` | Phải trả 2xx, redirect không tính |
| `deploy.healthcheckTimeout` | `[deploy] startup_grace_seconds` | 5–300, mặc định 60 |
| `deploy.cronSchedule` | `[cron.<name>]` với `schedule` và `command` | Giờ UTC, 5 field, cách nhau ít nhất 5 phút. Gói dùng thử không có cron |
| Service chạy nền, không nhận HTTP | `[processes.<name>]` | Số lượng theo gói |
| `deploy.preDeployCommand` | Không có | Xem bên dưới |
| `deploy.restartPolicyType`, `deploy.restartPolicyMaxRetries`, `build.watchPatterns`, `deploy.multiRegionConfig` | Không có key tương ứng trong `embra.toml` | |
| Root directory của service (monorepo) | `root` | |
| Variables | **Cài đặt → Secrets** → **"Dán .env"** | Xem [Secret](/huong-dan/secret/) |

### Pre-deploy command

Embra không chạy lệnh nào trước khi start. Nếu `preDeployCommand` của bạn chạy migration (`prisma migrate deploy`, `knex migrate`…), chuyển schema sang `migrations/NNNN_ten.sql`, vì Embra không cho app tự đổi schema và mọi migration đi qua migration gate. Xem [Chuẩn bị app](/huong-dan/chuan-bi-app/) và [Chạy migration an toàn](/huong-dan/migration-an-toan/).

Với lệnh khác (seed, warm cache), đưa vào code app chạy lúc start và viết sao cho chạy lại nhiều lần không hỏng, vì app start lại sau mỗi lần deploy.

### Variables

- Bỏ `DATABASE_URL` và biến reference tới service Postgres (kiểu `${{Postgres.DATABASE_URL}}`), vì Embra tự đặt `DATABASE_URL` khi `database = true`.
- Biến `RAILWAY_*` không còn trên Embra, nên kiểm xem app có đọc chúng không.

## Lấy dump Postgres từ Railway

1. Mở service Postgres → **Settings → Networking** → thêm **Public Access**. Railway tạo TCP Proxy và biến `DATABASE_PUBLIC_URL`; TCP Proxy tính phí Network Egress.
2. Chạy trên máy của bạn, thay `<DATABASE_PUBLIC_URL>` bằng giá trị biến đó:

   ```sh
   pg_dump --data-only --no-owner --no-acl -n public -d "<DATABASE_PUBLIC_URL>" | gzip > data.sql.gz
   ```

3. Import theo [Nhập dữ liệu Postgres](/huong-dan/chuyen-app-co-san/#nhập-dữ-liệu-postgres). Import xong thì tắt Public Access để TCP Proxy không tiếp tục tính phí.

## Làm tiếp

Các bước còn lại (schema, secret, import, domain) nằm ở [Chuyển app có sẵn sang Embra](/huong-dan/chuyen-app-co-san/). Nếu database dùng extension, trigger, function hay view, đọc [phần này](/huong-dan/chuyen-app-co-san/#database-có-extension-trigger-function-view) trước, vì migration có các lệnh đó bị từ chối.
