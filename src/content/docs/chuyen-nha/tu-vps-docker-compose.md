---
title: Chuyển từ VPS hoặc Docker Compose sang Embra
description: Đổi docker-compose.yml, pm2 hay systemd sang embra.toml, lấy dump Postgres từ container hoặc server, rồi làm các bước chuyển chung.
sidebar:
  order: 3
---

Map `docker-compose.yml` (hoặc pm2, systemd) sang `embra.toml`, lấy dump Postgres, rồi theo [Chuyển app có sẵn](/huong-dan/chuyen-app-co-san/) cho các bước còn lại.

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

Lệnh migration chạy lúc start (entrypoint script chạy `migrate`): bỏ khỏi `start`, chuyển schema sang `migrations/NNNN_ten.sql`. Xem [Chuẩn bị app](/huong-dan/chuan-bi-app/).

## Lấy dump Postgres

Postgres trong Compose:

```sh
docker compose exec -T <db-service> pg_dump --data-only --no-owner --no-acl -n public -U <db-user> <db-name> | gzip > data.sql.gz
```

Postgres cài trực tiếp trên VPS:

```sh
pg_dump --data-only --no-owner --no-acl -n public -d "<DATABASE_URL>" | gzip > data.sql.gz
```

Rồi import theo [Nhập dữ liệu Postgres](/huong-dan/chuyen-app-co-san/#nhập-dữ-liệu-postgres). Chạy lệnh trên **sau khi** dừng ghi ở app cũ.

## Làm tiếp

Các bước còn lại (schema, secret, import, domain) nằm ở [Chuyển app có sẵn sang Embra](/huong-dan/chuyen-app-co-san/). Database dùng extension, trigger, function hay view: đọc [phần này](/huong-dan/chuyen-app-co-san/#database-có-extension-trigger-function-view) trước.
