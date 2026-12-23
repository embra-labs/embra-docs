---
title: Chuyển từ VPS hoặc Docker Compose sang Embra
description: Đổi docker-compose.yml, pm2 hay systemd sang embra.toml, lấy dump Postgres từ container hoặc server, rồi làm các bước chuyển chung.
sidebar:
  order: 3
---

Trang này chỉ bạn đổi `docker-compose.yml` (hoặc pm2, systemd) sang `embra.toml`, rồi lấy dump Postgres ra. Mấy bước còn lại chuyển từ đâu qua cũng giống nhau, nên bạn làm theo [Chuyển app có sẵn](/huong-dan/chuyen-app-co-san/).

## Compose, pm2, systemd → Embra

| Nguồn | Embra | Ghi chú |
|---|---|---|
| `build`, `Dockerfile` | `[build] dockerfile` | Có `Dockerfile` ở root thì Embra tự dùng. Không có thì Railpack tự nhận diện |
| `command` (Compose), `ExecStart` (systemd), `pm2 start …` | `[deploy] start` | Viết dạng mảng: `["node", "dist/main.js"]` |
| `ports` | `[deploy] port` | Listen `0.0.0.0` trên port đó, 1024–65535, mặc định 3000. Không cần publish port |
| `healthcheck` | `[deploy] health_path` | Embra gọi `GET` tới path, cần 2xx |
| `environment`, `env_file`, `EnvironmentFile` | **Cài đặt → Secrets** → **"Dán .env"** | Xem [Secret](/huong-dan/secret/) |
| Service app thứ hai chạy nền (queue worker) | `[processes.<name>]` | Số lượng theo gói |
| crontab, systemd timer | `[cron.<name>]` | Giờ UTC, 5 field, cách nhau ít nhất 5 phút. Kiểm lại giờ nếu crontab cũ chạy theo giờ địa phương |
| Service `postgres` | `database = true` | Postgres 18 riêng cho environment, `DATABASE_URL` do Embra đặt |
| `volumes`, ghi file vào đĩa | Bucket S3 | Filesystem read-only, chỉ `/tmp` ghi được. [Lưu file](/huong-dan/luu-file/) |
| Service `redis` | Không có tương ứng | Embra chỉ dựng Postgres (`database = true`) |

Nếu entrypoint script của bạn đang chạy lệnh `migrate` lúc start thì bạn bỏ lệnh đó khỏi `start` rồi chuyển schema sang `migrations/NNNN_ten.sql`, vì trên Embra app không tự đổi được schema. Xem thêm ở [Chuẩn bị app](/huong-dan/chuan-bi-app/).

## Lấy dump Postgres

Nếu Postgres chạy trong Compose:

```sh
docker compose exec -T <db-service> pg_dump --data-only --no-owner --no-acl -n public -U <db-user> <db-name> | gzip > data.sql.gz
```

Còn nếu Postgres cài thẳng trên VPS:

```sh
pg_dump --data-only --no-owner --no-acl -n public -d "<DATABASE_URL>" | gzip > data.sql.gz
```

Nhớ là phải dừng ghi ở app cũ **rồi mới** chạy lệnh dump, vì data nào ghi sau lúc dump thì sẽ không có trong file. Dump xong thì bạn import theo [Nhập dữ liệu Postgres](/huong-dan/chuyen-app-co-san/#nhập-dữ-liệu-postgres).

## Làm tiếp

Các bước còn lại (schema, secret, import, domain) nằm ở [Chuyển app có sẵn sang Embra](/huong-dan/chuyen-app-co-san/). Nếu database của bạn có dùng extension, trigger, function hay view thì nên đọc [phần này](/huong-dan/chuyen-app-co-san/#database-có-extension-trigger-function-view) trước, vì migration có mấy lệnh đó sẽ bị từ chối.
