---
title: Bắt đầu nhanh
description: Hướng dẫn từng bước cho người mới - deploy app mẫu Astro + NestJS có Postgres từ GitHub, thêm migration, duyệt plan và rollback.
sidebar:
  order: 2
---

Hướng dẫn này dùng repo mẫu [embra-labs/sample-astro-nest](https://github.com/embra-labs/sample-astro-nest) (Astro + React, NestJS, Prisma, Postgres). Bạn fork repo, deploy, thêm một migration, rồi thử rollback. Kết thúc bạn có app chạy ở `https://<tên-app>-production-<mã>.onembra.com` với Postgres riêng.

Bạn cần:

- Account GitHub tạo được ít nhất 30 ngày.
- Máy có `git`, để sửa repo ở bước 6 và 7. Embra tự build, bạn không cần cài Node.

Repo của bạn thì làm theo [Chuẩn bị app](/huong-dan/chuan-bi-app/) thay cho bước 2. Các bước còn lại giống nhau.

## 1. Đăng nhập

1. Mở console, bấm **"Đăng nhập bằng GitHub"**.

Embra tạo workspace dùng thử 14 ngày (1 project, 1 environment, 1 Postgres). Banner **"Dùng thử tới DD/MM · sau đó tính theo usage"** hiện ở đầu trang.

Nếu thấy **"Chưa vào được Embra"**: account GitHub chưa đủ 30 ngày, hoặc hôm nay đã hết lượt dùng thử. Xem [Tài khoản, dùng thử và thanh toán](/huong-dan/tai-khoan-va-goi/#đăng-nhập).

## 2. Fork repo mẫu

1. Mở https://github.com/embra-labs/sample-astro-nest, bấm **Fork**.
2. Clone bản fork về máy: `git clone https://github.com/<tên-github>/sample-astro-nest.git`.

Fork cần thiết vì Embra sẽ build từ repo trong account của bạn, và bạn push commit vào đó ở bước 6.

Trong repo, `embra.toml` khai port 3000, health check `/healthz`, thư mục `migrations` và `database = true`. Dòng cuối làm Embra tạo một Postgres cho environment. Thư mục `migrations/` có hai file, `0001_init.sql` (bảng `notes`) và `0002_notes_pinned.sql` (cột `notes.pinned`). Embra chạy hai file này ở lần deploy đầu.

## 3. Deploy lần đầu

1. Bấm **"＋ Tạo mới"** → **"Deploy từ GitHub"**.
2. Bấm **"Kết nối GitHub ↗"**, cài Embra GitHub App cho account của bạn và chọn repo vừa fork.
3. Quay lại console, chọn repo → **"Tiếp tục"**.
4. Nhập **Tên app** (chữ thường, số, dấu `-`, bắt đầu bằng chữ cái). Giữ nguyên **Git branch** và **Thư mục gốc** trong **"Cấu hình nâng cao"**.
5. Bấm **"Tạo và deploy"**.

Embra tạo environment `production` và Postgres, rồi build. Trang Tổng quan hiện tiến độ build. Build xong thì xuất hiện thanh **"… thay đổi chờ áp dụng"**: Embra chưa đưa gì lên production, đang chờ bạn duyệt.

![Thanh plan chờ duyệt với nút Xem và duyệt](../../../assets/screens/deploy-github-plan.png)

- Không thấy repo: bấm **"Không thấy repo? Cập nhật quyền GitHub"**, chọn repo, rồi **"Tải lại"**.
- Build fail: bấm **"Xem build logs"**, tra mã lỗi ở [Mã lỗi và cách sửa](/loi/).

## 4. Duyệt bản đầu tiên

Production luôn chờ Owner hoặc Admin duyệt, kể cả bản đầu tiên. Người duyệt xem trước Embra sắp làm gì với app và database.

1. Bấm **"Xem và duyệt"**.
2. Đọc các thay đổi. Phần **Migration** liệt kê `0001_init.sql` và `0002_notes_pinned.sql`.
3. Gõ tên environment (`production`) → **"Duyệt và deploy"**.

Trạng thái chạy qua **"Đang chạy migration"**, **"Đang khởi động"**, **"Đang chuyển traffic"**, **"Đã nhận traffic, đang theo dõi"**, rồi **"Deploy thành công"**.

Nếu thấy `HEALTHCHECK_FAILED`: app đã start nhưng `/healthz` không trả 200. Trong repo mẫu, `/healthz` chạm database nên nó cũng fail khi Postgres chưa gắn đúng. Xem [Health check](/huong-dan/chuan-bi-app/#health-check).

## 5. Mở app

1. Mở `https://<tên-app>-production-<mã>.onembra.com` (link ở trang Tổng quan).

Trang chủ của repo mẫu đọc thẳng Postgres của environment. Phần **Migration** liệt kê hai file `0001_init.sql` và `0002_notes_pinned.sql`, mỗi file có danh sách object nó tạo (table, column, index) và một chấm xanh khi object đó có thật trong database. Phần **Table** cho số dòng của từng bảng.

Thử ghi data: gõ vài chữ vào ô **"Viết một note…"**, bấm **Thêm**. Dòng `notes` ở phần **Table** tăng lên (trang tự làm mới mỗi 10 giây). Data này nằm trong Postgres của bạn, không nằm trong container, nên còn nguyên sau mỗi lần deploy.

## 6. Đổi schema: thêm migration

Repo có sẵn `demo/0003_notes_pinned_index.sql`, tạo index trên bảng `notes`. Embra chỉ đọc thư mục `migrations/` (khai trong `embra.toml`), nên file này chưa chạy. Chuyển nó sang `migrations/`:

```sh
git mv demo/0003_notes_pinned_index.sql migrations/
git commit -m "Index pinned notes (migration 0003)"
git push
```

Chờ build xong rồi bấm **"Xem và duyệt"**. Phần **Migration** giờ có `0003_notes_pinned_index.sql`. `CREATE INDEX` chặn ghi vào bảng `notes` trong lúc index được tạo, nên gate xếp file này vào lớp C và plan ghi "lớp nặng nhất C". Embra chạy thử migration trên bản sao dữ liệu trước (mục **Chạy thử / thời gian khoá bảng**). Thời gian khoá bảng trên production thì Embra chưa đo, nên với bảng lớn bạn phải tự tính việc ghi bị chặn bao lâu.

Gõ `production` → **"Duyệt và deploy"**.

Trạng thái qua **"Đang chạy migration"** rồi **"Deploy thành công"**. Trang app hiện ba migration, và index `notes_pinned_created_at_idx` có chấm xanh khi bạn mở `0003`. Các note đã thêm ở bước 5 vẫn còn.

Nếu thấy:

- Plan không hiện migration mới: file chưa nằm trong `migrations/`, hoặc tên không theo mẫu `NNNN_ten.sql`. Xem [Database và migration](/huong-dan/database-va-migration/#viết-migration).
- Chạy thử fail ([`MIGRATION_REHEARSAL_FAILED`](/loi/#migration_rehearsal_failed)): sửa SQL, push lại. Production chưa bị đụng.
- **"Cần xác minh dữ liệu"**: Embra không rõ migration đã chạy xong chưa nên dừng. Đừng sửa file hay chạy SQL tay. Xem [`MIGRATION_UNKNOWN`](/loi/#migration_unknown).

Quy trình đầy đủ: [Chạy migration an toàn](/huong-dan/migration-an-toan/).

## 7. Rollback

Rollback chạy lại code của bản deploy ngay trước, không tua database. Vì vậy Embra từ chối khi đã có migration chạy sau bản đó ([`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible)): code cũ có thể không chạy được trên schema mới. Ở bước này bạn thử bằng một thay đổi chỉ có code, không có migration, nên rollback về bản ở bước 6 được.

1. Trong `web/src/pages/index.astro`, đổi chữ trong thẻ `<h1>` rồi commit và push.
2. Chờ build xong, bấm **"Xem và duyệt"** → gõ `production` → **"Duyệt và deploy"**. Tải lại app: tiêu đề mới.
3. Ở dải **"Lịch sử & khôi phục"** trên trang environment, bấm **"Quay về bản trước"**.
4. Gõ `production` rồi bấm **"Quay về bản trước"** trong hộp thoại.

![Dải Lịch sử & khôi phục với nút Quay về bản trước](../../../assets/screens/rollback-rail.png)

Trạng thái chuyển sang **"Đã quay về"**, tiêu đề cũ trở lại, ba migration và các note vẫn còn. Rollback không cần duyệt vì bản đó đã từng được duyệt và chạy.

Nếu thấy:

- Nút **"Quay về bản trước"** bị khoá: environment cần ít nhất 2 lần deploy thành công và không có operation khác đang chạy.
- Embra từ chối với `ROLLBACK_INCOMPATIBLE`: lần này không xảy ra vì thay đổi chỉ có code. Nó xảy ra nếu bạn rollback về bản trước bước 6 (từ `0003` về bản chỉ có `0001`, `0002`). Cách sửa là commit mới, xem [`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible).
- Bấm lần hai không lùi thêm mà đưa bản vừa rời trở lại. Xem [Rollback và khôi phục backup](/huong-dan/rollback-va-khoi-phuc/#bấm-rollback-lần-thứ-hai).

## 8. Sau 14 ngày dùng thử

Đã nạp tiền ít nhất một lần thì hết dùng thử workspace vẫn chạy, chuyển sang tính theo usage, data giữ nguyên. Chưa từng nạp thì app tạm dừng, không tính tiền, data giữ 30 ngày rồi bị xoá: [Chưa từng nạp tiền](/huong-dan/tai-khoan-va-goi/#chưa-từng-nạp-tiền). Owner nạp tiền bằng VietQR: [Nạp tiền bằng VietQR](/huong-dan/tai-khoan-va-goi/#nạp-tiền-bằng-vietqr). Không muốn bị tính tiền thì xoá workspace trước ngày hết dùng thử.

## Dùng CLI?

Cùng quy trình bằng CLI: [cài đặt](/cli/cai-dat/), rồi:

```sh
embra login
embra up
```

`embra up` chạy trong thư mục app. Rehearsal migration từ máy bạn: `embra plan`. Rollback staging: `embra rollback`; rollback production làm trên web. Danh sách lệnh và exit code: [Lệnh CLI](/cli/lenh/).

## Gặp lỗi

| Thấy gì | Làm gì |
|---|---|
| Build fail | Bấm **"Xem build logs"** ở trang Tổng quan, tra mã lỗi ở [Mã lỗi và cách sửa](/loi/) |
| App không lên (`HEALTHCHECK_FAILED`) | Kiểm port và health check path. Xem [Health check](/huong-dan/chuan-bi-app/#health-check) |
| Trang Tổng quan hiện **"Đội Embra cần kiểm tra trước khi bạn deploy tiếp"**, hoặc **"Cần xác minh dữ liệu"**, **"Cần đội Embra hỗ trợ"** | Một thao tác chưa rõ kết quả, Embra dừng thay vì tự retry. Email hello@embra.cloud, xem [Khi Embra dừng lại chờ kiểm tra](/loi/#recovery_required) |

## Tiếp theo

- Cấu hình của repo mẫu: [NestJS](/framework/nestjs/), [Monorepo](/huong-dan/monorepo/)
- [Domain riêng](/huong-dan/domain-rieng/), [Secret](/huong-dan/secret/), [Lưu file (bucket S3)](/huong-dan/luu-file/)
- [Thành viên và phân quyền](/workspace/phan-quyen/)
- [Expand/contract](/huong-dan/expand-contract/): đổi schema mà không làm hỏng bản đang chạy
