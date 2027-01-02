---
title: Chuyển từ Render sang Embra
description: Đổi render.yaml (Blueprint) sang embra.toml, lấy dump Postgres từ Render, rồi làm các bước chuyển chung.
sidebar:
  order: 2
---

Trang này chỉ bạn đổi `render.yaml` sang `embra.toml`, rồi lấy dump Postgres ra. Mấy bước còn lại chuyển từ đâu qua cũng giống nhau, nên bạn làm theo [Chuyển app có sẵn](/huong-dan/chuyen-app-co-san/).

## Blueprint Render → Embra

| Render (`render.yaml`) | Embra | Ghi chú |
|---|---|---|
| `type: web` | `[deploy]` | App web chính của environment |
| `type: worker` | `[processes.<name>]` | Tên chữ thường và số, tối đa 16 ký tự, không được là `web` |
| `type: cron` + `schedule` | `[cron.<name>]` với `schedule` và `command` | Giờ UTC, 5 field, cách nhau ít nhất 5 phút. Gói miễn phí và dùng thử không có cron |
| `type: pserv`, `type: keyvalue` | Không có khai báo tương ứng trong `embra.toml` | Embra chỉ dựng Postgres (`database = true`) |
| `runtime: docker`, `dockerfilePath` | `[build] builder = "dockerfile"`, `[build] dockerfile` | Có `Dockerfile` ở root thì Embra tự dùng |
| `runtime: node`, `python`… | Railpack tự nhận diện | Cần ép thì đặt `[build] builder = "railpack"` |
| `rootDir` | `root` | |
| `buildCommand` | Không có | Đưa vào `Dockerfile` nếu cần |
| `startCommand` | `[deploy] start` | Viết dạng mảng: `["node", "dist/main.js"]` |
| `healthCheckPath` | `[deploy] health_path` | Phải trả 2xx, redirect không tính |
| `preDeployCommand` | Không có | Xem bên dưới |
| `envVars` | **Cài đặt → Secrets** → **"Dán .env"** | Xem bên dưới |
| `databases` | `database = true` | Postgres riêng cho mỗi environment |

### Pre-deploy command

Embra không chạy lệnh nào giữa build và start. Nếu `preDeployCommand` của bạn đang chạy migration thì bạn chuyển schema sang `migrations/NNNN_ten.sql`, vì trên Embra app không được tự đổi schema, migration nào cũng phải đi qua migration gate. Xem thêm ở [Chuẩn bị app](/huong-dan/chuan-bi-app/) và [Chạy migration an toàn](/huong-dan/migration-an-toan/).

Còn mấy lệnh khác (seed, warm cache) thì bạn đưa vào code app để chạy lúc start. Nhớ viết sao cho chạy lại nhiều lần cũng không hỏng, vì mỗi lần deploy là app start lại.

### Env vars

- `fromDatabase` (connection string của Render Postgres) thì bạn bỏ đi, vì Embra tự đặt `DATABASE_URL` rồi.
- Biến nào có `generateValue: true` hoặc `sync: false` thì giá trị nằm trong dashboard Render chứ không nằm trong `render.yaml`. Nếu app cần giữ giá trị cũ (session, dữ liệu mã hoá) thì bạn copy giá trị đang chạy từ dashboard sang Secrets.
- Biến `RENDER_*` sang Embra không còn nữa, nên bạn kiểm xem app có đang đọc biến nào không.

## Lấy dump Postgres từ Render

1. Lấy **external database URL** của database trên Render dashboard.
2. Chạy trên máy của bạn, thay `<EXTERNAL_DATABASE_URL>`:

   ```sh
   pg_dump --data-only --no-owner --no-acl -n public -d "<EXTERNAL_DATABASE_URL>" | gzip > data.sql.gz
   ```

3. Import theo [Nhập dữ liệu Postgres](/huong-dan/chuyen-app-co-san/#nhập-dữ-liệu-postgres).

Bạn đừng dùng file export từ trang **Recovery** của Render (`.dir.tar.gz`, định dạng directory) hay dump thiếu `--data-only`, vì Embra chỉ nhận SQL thuần data-only nên hai loại đó không import được.

## Làm tiếp

Các bước còn lại (schema, secret, import, domain) nằm ở [Chuyển app có sẵn sang Embra](/huong-dan/chuyen-app-co-san/). Nếu database của bạn có dùng extension, trigger, function hay view thì nên đọc [phần này](/huong-dan/chuyen-app-co-san/#database-có-extension-trigger-function-view) trước, vì có vài câu trong file `pg_dump` phải sửa.
