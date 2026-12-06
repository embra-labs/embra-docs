---
title: Xem log và theo dõi app
description: Build log, app log live và lịch sử, trạng thái app, health check, metrics và lịch sử deploy trên console.
sidebar:
  order: 12
---

## Mọi thứ nằm ở đâu?

| Cần xem | Chỗ trên console |
|---|---|
| App có đang ổn không | Dải trạng thái đầu trang environment |
| Build log | **"Logs"** → **"Build"** |
| App log | **"Logs"** → **"Runtime"** |
| CPU, RAM, request, lỗi 5xx | **"Logs"** → **"Số liệu"** |
| Các lần deploy, rollback, restore | **"Lần deploy"** |
| Ai đã làm gì | Khung **"Hoạt động"** ở trang Tổng quan |

Mọi role trong workspace, kể cả Viewer, đều xem được log và metrics.

## Đọc trạng thái app

Dải đầu trang environment có một nhãn tóm tắt, kèm ba mục: **Health check**, **Traffic**, **Backup**. Console refresh mỗi 5 giây và chỉ báo **"Mọi thứ ổn"** khi cả ba mục đã xác nhận. Chưa thấy nhãn đó thì xem từng mục để biết mục nào chưa đạt.

| Nhãn | Nghĩa |
|---|---|
| **"Mọi thứ ổn"** | Health check đạt, bản mới nhất nhận toàn bộ traffic, backup đã restore thử thành công (nếu có database) |
| **"Đang chạy"** | Health check đạt, nhưng còn mục chưa xác nhận, ví dụ backup chưa restore thử lần nào |
| **"Cần bạn xem"** | Đang chuyển traffic sang bản mới, lần restore thử backup gần nhất fail, hoặc kho backup thiếu dữ liệu |
| **"Có sự cố"** | App không qua health check, thao tác gần nhất fail, hoặc environment bị chặn |
| **"Chưa xác nhận"** | Chưa lấy được trạng thái mới, hoặc chưa có kết quả health check |
| **"Chưa deploy"** | Environment chưa có bản deploy nào |

<details>
<summary>Trạng thái từng service trong bảng "Những gì đang chạy"</summary>

| Service hiện | Nghĩa |
|---|---|
| **"Khoẻ"** | `health_path` trả mã 2xx |
| **"Không qua health check"** | `health_path` trả mã lỗi hoặc không nhận kết nối |
| **"Chưa có kết quả health check"** | Chưa hỏi được server |
| **"Chưa kiểm tra được worker"** | Worker chưa có health check riêng |

</details>

Cách đặt `health_path` và điều kiện đạt khi deploy: xem [Chuẩn bị app](/huong-dan/chuan-bi-app/#health-check).

## Xem log build

1. Mở **"Logs"** → **"Build"**.
2. Chọn build ở ô **"Bản build"** (mặc định là lần mới nhất).
3. Đọc log. Build đang chạy thì log hiện dần.

Build fail thì tra mã lỗi ở [Mã lỗi và cách sửa](/loi/). Build log giữ 30 ngày sau khi build kết thúc.

## Xem log app trực tiếp

1. Mở **"Logs"** → **"Runtime"**.
2. Chọn service ở ô **"Service"** (`web` hoặc tên worker).
3. Chọn **"Trực tiếp"**. Dòng mới hiện ngay khi app in ra.

- Dòng **APP** do app ghi, dòng **EMBRA** là thông báo của platform.
- Filter theo chuỗi, nguồn, log level hoặc thời gian. **"Tạm dừng cuộn"** để đọc, **"Theo dòng mới nhất"** để chạy tiếp.
- Chỉ xem được bản đang chạy. Log bản cũ nằm ở chế độ **"Lịch sử"**.
- App chưa chạy thì tab hiện **"Chưa có runtime log"** → bấm **"Xem build log"** để xem bước chuẩn bị.

| Giới hạn | Mức |
|---|---|
| Dòng giữ trong browser | Tối đa 5.000. **"Sao chép"** và **"Tải .txt"** lấy các dòng đang hiển thị |
| Log stream mở cùng lúc | Tối đa 5 mỗi workspace. Mở thêm thì báo [`QUOTA_EXCEEDED`](/loi/#quota_exceeded); đóng bớt tab |

### Giờ trong log

Container chạy giờ UTC, nên muốn app in giờ Việt Nam thì đặt secret `TZ` = `Asia/Ho_Chi_Minh`. Giờ console ghi cạnh mỗi dòng là lúc Embra đọc dòng đó, không phải lúc app ghi, vì vậy hai giờ này có thể lệch nhau.

## Tìm trong lịch sử log

1. Ở **"Logs"** → **"Runtime"**, chọn **"Lịch sử"**.
2. Nhập chuỗi cần tìm (exact match, không phải regex).
3. Chọn khoảng thời gian, từ **"30 phút qua"** tới **"30 ngày qua"** → **"Tìm"**.

- Lịch sử gồm log của các bản đã chạy trước, và request log ở edge (chọn nguồn **"Request (edge)"**).
- Mỗi lần tìm trả tối đa 500 dòng mới nhất. Cần dòng cũ hơn thì thu hẹp khoảng thời gian hoặc thêm chuỗi tìm, để kết quả ít hơn 500 dòng.
- Số ngày giữ tuỳ gói, tối đa 30 ngày; console ghi số ngày của gói bạn. Chọn khoảng dài hơn thì báo [`QUOTA_EXCEEDED`](/loi/#quota_exceeded).
- Thấy `Máy chủ này chưa bật lịch sử log` ([`TEMPORARILY_UNAVAILABLE`](/loi/#temporarily_unavailable)): server của bạn chưa bật lịch sử log, nên bạn dùng chế độ **"Trực tiếp"** để xem log.

## Xem metrics

1. Mở **"Logs"** → **"Số liệu"**.
2. Ở **"Xem cho"**, chọn **"Toàn environment (HTTP)"**, một service, hoặc Postgres.
3. Chọn khoảng thời gian: 1 giờ, 6 giờ, 24 giờ, 7, 14 hoặc 30 ngày.

| Biểu đồ | Đo gì |
|---|---|
| Request mỗi giây, Tỉ lệ lỗi 5xx, Độ trễ p95 | Request qua edge, cho toàn environment |
| CPU (core), Bộ nhớ | Từng service, kèm giới hạn của service |
| Dung lượng Postgres đã dùng | Database của environment |

Biểu đồ có mốc deploy, rollback, restore, migration, và đếm số lần app restart hoặc out-of-memory (OOM). Metrics giữ bao lâu tuỳ gói, tối đa 30 ngày.

## Xem lịch sử deploy

Mở **"Lần deploy"**: build, deploy, rollback và restore data, lấy từ 100 thao tác gần nhất. Filter bằng **"Tất cả"**, **"Deploy"**, **"Lỗi"**, **"Chờ duyệt"**. Bấm một dòng để xem chi tiết.

<details>
<summary>Ý nghĩa từng trạng thái</summary>

| Trạng thái | Nghĩa |
|---|---|
| **"Chờ duyệt"** | Plan chờ Owner hoặc Admin approve |
| **"Đang chạy thử migration"**, **"Đang chạy migration"** | Đang rehearsal trên bản copy, hoặc đang chạy trên production |
| **"Đang khởi động"**, **"Đang chuyển traffic"** | Bản mới đang lên |
| **"Đã nhận traffic, đang theo dõi"** | Bản mới đã nhận traffic, Embra đang theo dõi thêm |
| **"Deploy thành công"**, **"Hoàn tất"** | Xong |
| **"Thất bại"**, **"Đã huỷ"**, **"Đã từ chối"** | Dừng lại; bản cũ vẫn chạy nếu lỗi trước khi chuyển traffic |
| **"Cần đội Embra hỗ trợ"** | Không rõ kết quả, xem [`RECOVERY_REQUIRED`](/loi/#recovery_required) |
| **"Cần xác minh dữ liệu"** | Không rõ migration đã chạy chưa, xem [`MIGRATION_UNKNOWN`](/loi/#migration_unknown) |

</details>

Dải **"Lịch sử & khôi phục"** ở đầu trang vẽ các lần deploy trong tối đa 48 giờ gần nhất, cạnh khoảng data restore được. Xem [Rollback và khôi phục backup](/huong-dan/rollback-va-khoi-phuc/).

## Thông báo khi app lỗi

Embra gửi email cho owner, admin và developer của workspace (không gửi viewer, không gửi token) khi:

- Một deploy production đang chờ duyệt. Người tạo plan không nhận email này.
- Build hoặc deploy fail. Email có mã lỗi và link tới [Mã lỗi và cách sửa](/loi/).
- App dừng hoặc restart liên tục. Tối đa một email mỗi environment trong 24 giờ.

Email không chứa log hay nội dung từ app. Không muốn nhận thì bấm link huỷ đăng ký trong email. Embra chưa có thông báo qua Zalo, Slack hay webhook; nếu cần báo trong script thì dùng `embra wait` và `embra events`.

## Dùng CLI

Lệnh tương ứng ([cài CLI](/cli/cai-dat/)):

```sh
embra logs --env <project>/<env> --follow
embra logs --env <project>/<env> --process <worker-name>
embra logs --env <project>/<env> --since 2h --grep "timeout"
embra logs --build <op_id>
embra metrics --env <project>/<env> --range 7d
embra events --env <project>/<env>
```

`embra logs --since` tìm trong lịch sử log, mặc định 200 dòng, tối đa 1000 (`--limit`).

## Xem thêm

- [Deploy từ GitHub](/huong-dan/deploy-tu-github/)
- [Chuẩn bị app: health check](/huong-dan/chuan-bi-app/#health-check)
- [Rollback và khôi phục backup](/huong-dan/rollback-va-khoi-phuc/)
- [Mã lỗi và cách sửa](/loi/)
