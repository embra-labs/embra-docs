---
title: Bắt đầu nhanh
description: Hướng dẫn từng bước cho người mới - deploy app mẫu Astro + NestJS có Postgres từ GitHub, thêm migration, duyệt plan và rollback.
sidebar:
  order: 2
---

Hướng dẫn này dùng repo mẫu [embra-labs/sample-astro-nest](https://github.com/embra-labs/sample-astro-nest) (Astro + React, NestJS, Prisma, Postgres). Bạn sẽ fork repo này, deploy lên, thêm một migration rồi thử rollback. Làm xong thì bạn có một app chạy ở `https://<tên-app>-production-<mã>.onembra.com`, kèm Postgres riêng.

Bạn cần:

- Một account GitHub đã tạo được ít nhất 30 ngày.
- Máy có sẵn `git`, vì tới bước 6 và 7 bạn sẽ sửa repo. Còn Node thì không cần cài, vì Embra tự build cho bạn.

Nếu bạn muốn dùng luôn repo của mình thì làm theo [Chuẩn bị app](/huong-dan/chuan-bi-app/) thay cho bước 2, còn các bước khác vẫn giống vậy.

## 1. Đăng nhập

1. Mở [console](https://console.embra.cloud/), bấm **"Đăng nhập bằng GitHub"**.

Đăng nhập xong thì Embra tạo cho bạn một workspace dùng thử 14 ngày (1 project, 1 environment, 1 Postgres). Banner **"Dùng thử tới DD/MM · sau đó tính theo usage"** hiện ở đầu trang.

Nếu bạn thấy **"Chưa vào được Embra"** là do account GitHub chưa đủ 30 ngày, hoặc hôm nay đã hết lượt dùng thử. Xem thêm ở [Tài khoản, dùng thử và thanh toán](/huong-dan/tai-khoan-va-goi/#đăng-nhập).

## 2. Fork repo mẫu

1. Mở https://github.com/embra-labs/sample-astro-nest, bấm **Fork**.
2. Clone bản fork về máy: `git clone https://github.com/<tên-github>/sample-astro-nest.git`.

Bạn cần fork vì Embra build từ repo nằm trong account của bạn, và tới bước 6 bạn cũng sẽ push commit vào đó.

Trong repo, `embra.toml` khai port 3000, health check `/healthz`, thư mục `migrations` và `database = true`. Nhờ dòng cuối mà Embra biết phải tạo một Postgres cho environment. Còn thư mục `migrations/` thì có hai file, `0001_init.sql` (bảng `notes`) và `0002_notes_pinned.sql` (cột `notes.pinned`). Embra sẽ chạy hai file này ở lần deploy đầu.

## 3. Deploy lần đầu

1. Bấm **"＋ Tạo mới"** → **"Deploy từ GitHub"**.
2. Bấm **"Kết nối GitHub ↗"**, cài Embra GitHub App cho account của bạn và chọn repo vừa fork.
3. Quay lại console, chọn repo → **"Tiếp tục"**.
4. Nhập **Tên app** (chữ thường, số, dấu `-`, bắt đầu bằng chữ cái). Giữ nguyên **Git branch** và **Thư mục gốc** trong **"Cấu hình nâng cao"**.
5. Bấm **"Tạo và deploy"**.

Embra tạo environment `production` và Postgres rồi bắt đầu build, bạn xem tiến độ ở trang Tổng quan. Build xong thì có thanh **"… thay đổi chờ áp dụng"** hiện ra. Lúc này Embra chưa đưa gì lên production cả, mà đang chờ bạn duyệt.

![Thanh plan chờ duyệt với nút Xem và duyệt](../../../assets/screens/deploy-github-plan.png)

- Nếu không thấy repo thì bấm **"Không thấy repo? Cập nhật quyền GitHub"**, chọn repo, rồi **"Tải lại"**.
- Nếu build fail thì bấm **"Xem build logs"**, rồi tra mã lỗi ở [Mã lỗi và cách sửa](/loi/).

## 4. Duyệt bản đầu tiên

Production mặc định chờ Owner hoặc Admin duyệt, còn bản đầu tiên thì lúc nào cũng phải duyệt. Nhờ vậy mà người duyệt xem trước được Embra sắp làm gì với app và database.

1. Bấm **"Xem và duyệt"**.
2. Đọc các thay đổi. Phần **Migration** liệt kê `0001_init.sql` và `0002_notes_pinned.sql`.
3. Gõ tên environment (`production`) → **"Duyệt và deploy"**.

Trạng thái sẽ chạy lần lượt qua **"Đang chạy migration"**, **"Đang khởi động"**, **"Đang chuyển traffic"**, **"Đã nhận traffic, đang theo dõi"**, rồi **"Deploy thành công"**.

Nếu bạn thấy `HEALTHCHECK_FAILED` tức là app đã start nhưng `/healthz` không trả 200. Trong repo mẫu, `/healthz` có gọi tới database, nên Postgres chưa gắn đúng thì nó cũng fail. Xem thêm ở [Health check](/huong-dan/chuan-bi-app/#health-check).

## 5. Mở app

1. Mở `https://<tên-app>-production-<mã>.onembra.com` (link ở trang Tổng quan).

Trang chủ của repo mẫu đọc thẳng Postgres của environment. Phần **Migration** liệt kê hai file `0001_init.sql` và `0002_notes_pinned.sql`, mỗi file có danh sách object nó tạo (table, column, index) và một chấm xanh khi object đó có thật trong database. Còn phần **Table** thì cho biết mỗi bảng đang có bao nhiêu dòng.

Giờ bạn thử ghi data xem sao: gõ vài chữ vào ô **"Viết một note…"** rồi bấm **Thêm**. Số dòng của `notes` ở phần **Table** sẽ tăng lên (trang tự làm mới mỗi 10 giây). Data này nằm trong Postgres của bạn chứ không nằm trong container, nên deploy lại bao nhiêu lần vẫn còn nguyên.

## 6. Đổi schema: thêm migration

Repo có sẵn `demo/0003_notes_pinned_index.sql`, tạo index trên bảng `notes`. Embra chỉ đọc thư mục `migrations/` (khai trong `embra.toml`), nên file này vẫn chưa chạy. Muốn nó chạy thì bạn chuyển nó sang `migrations/`:

```sh
git mv demo/0003_notes_pinned_index.sql migrations/
git commit -m "Index pinned notes (migration 0003)"
git push
```

Bạn chờ build xong rồi bấm **"Xem và duyệt"**. Phần **Migration** giờ đã có thêm `0003_notes_pinned_index.sql`. `CREATE INDEX` chặn ghi vào bảng `notes` trong lúc index được tạo, nên gate xếp file này vào lớp C và plan ghi "lớp nặng nhất C". Trước đó Embra đã chạy thử migration trên bản sao dữ liệu, bạn xem ở mục **Chạy thử / thời gian khoá bảng**. Còn thời gian khoá bảng trên production thì Embra chưa đo, nên nếu bảng của bạn lớn thì bạn phải tự tính xem việc ghi sẽ bị chặn bao lâu.

Đọc xong thì gõ `production` → **"Duyệt và deploy"**.

Trạng thái chạy qua **"Đang chạy migration"** rồi tới **"Deploy thành công"**. Trang app lúc này hiện ba migration, và index `notes_pinned_created_at_idx` có chấm xanh khi bạn mở `0003`. Mấy note bạn thêm ở bước 5 thì vẫn còn.

Nếu thấy:

- Plan không hiện migration mới là do file chưa nằm trong `migrations/`, hoặc tên không theo mẫu `NNNN_ten.sql`. Xem [Database và migration](/huong-dan/database-va-migration/#viết-migration).
- Chạy thử fail ([`MIGRATION_REHEARSAL_FAILED`](/loi/#migration_rehearsal_failed)) thì bạn sửa SQL rồi push lại. Production chưa bị đụng gì cả.
- **"Cần xác minh dữ liệu"** là lúc Embra không rõ migration đã chạy xong hay chưa, nên dừng lại. Gặp vậy thì bạn đừng sửa file hay chạy SQL tay, mà xem [`MIGRATION_UNKNOWN`](/loi/#migration_unknown).

Muốn xem quy trình đầy đủ thì đọc [Chạy migration an toàn](/huong-dan/migration-an-toan/).

## 7. Rollback

Rollback là chạy lại code của bản deploy ngay trước đó, còn database thì không tua lại. Vì vậy nếu đã có migration chạy sau bản đó thì Embra sẽ từ chối ([`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible)), do code cũ có thể không chạy được trên schema mới. Ở bước này bạn chỉ đổi code chứ không thêm migration, nên rollback về bản ở bước 6 được.

1. Trong `web/src/pages/index.astro`, đổi chữ trong thẻ `<h1>` rồi commit và push.
2. Chờ build xong, bấm **"Xem và duyệt"** → gõ `production` → **"Duyệt và deploy"**. Tải lại app thì thấy tiêu đề mới.
3. Ở dải **"Lịch sử & khôi phục"** trên trang environment, bấm **"Quay về bản trước"**.
4. Gõ `production` rồi bấm **"Quay về bản trước"** trong hộp thoại.

![Dải Lịch sử & khôi phục với nút Quay về bản trước](../../../assets/screens/rollback-rail.png)

Trạng thái chuyển sang **"Đã quay về"** và tiêu đề cũ trở lại, còn ba migration với các note thì vẫn y nguyên. Rollback không cần duyệt, vì bản đó đã từng được duyệt và chạy rồi.

Nếu thấy:

- Nút **"Quay về bản trước"** bị khoá thì bạn kiểm hai thứ: environment phải có ít nhất 2 lần deploy thành công, và không có operation nào khác đang chạy.
- Embra từ chối với `ROLLBACK_INCOMPATIBLE`: lần này bạn không gặp, vì thay đổi chỉ có code. Bạn sẽ gặp nếu rollback về bản trước bước 6 (từ `0003` về bản chỉ có `0001`, `0002`). Lúc đó thì sửa bằng một commit mới, xem [`ROLLBACK_INCOMPATIBLE`](/loi/#rollback_incompatible).
- Bấm lần thứ hai thì nó không lùi thêm, mà đưa bản bạn vừa rời trở lại. Xem [Rollback và khôi phục backup](/huong-dan/rollback-va-khoi-phuc/#bấm-rollback-lần-thứ-hai).

## 8. Sau 14 ngày dùng thử

Nếu bạn đã nạp tiền ít nhất một lần thì hết dùng thử workspace vẫn chạy tiếp, chỉ là chuyển sang tính theo usage, còn data giữ nguyên. Owner nạp bằng VietQR, cách làm ở [Nạp tiền bằng VietQR](/huong-dan/tai-khoan-va-goi/#nạp-tiền-bằng-vietqr).

Nếu bạn chưa nạp lần nào thì app tạm dừng và không bị tính tiền. Data được giữ 30 ngày, hết 30 ngày mà bạn vẫn chưa nạp thì Embra xoá workspace và toàn bộ data. Xem [Chưa từng nạp tiền](/huong-dan/tai-khoan-va-goi/#chưa-từng-nạp-tiền).

Còn nếu đã nạp mà không muốn bị tính tiền nữa thì bạn xoá workspace trước ngày hết dùng thử.

## Dùng CLI?

Bạn cũng làm được quy trình này bằng CLI. [Cài đặt](/cli/cai-dat/) xong thì chạy:

```sh
embra login
embra up
```

Nhớ chạy `embra up` trong thư mục app. Muốn chạy thử migration từ máy bạn thì dùng `embra plan`. Rollback staging thì dùng `embra rollback`, còn rollback production thì phải làm trên web. Danh sách lệnh và exit code nằm ở [Lệnh CLI](/cli/lenh/).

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
