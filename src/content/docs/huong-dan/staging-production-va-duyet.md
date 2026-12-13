---
title: Staging, production và duyệt
description: Environment là gì, plan deploy là gì, khi nào phải chờ approve, ai approve và cách approve trên console.
sidebar:
  order: 9
---

## Environment là gì

Mỗi project có một hoặc nhiều **environment**. Mỗi environment là một bản chạy riêng của app, có Postgres, secret, bucket và URL riêng. Vì tách riêng nên secret ở production **không** có ở staging, và ngược lại: tạo staging xong bạn phải đặt lại secret cho nó.

| Loại | Tạo thế nào | Deploy |
|---|---|---|
| `production` | Tự có khi tạo app từ GitHub | **Luôn chờ Owner hoặc Admin approve** |
| `staging` | Tạo tay | Tự deploy, trừ khi migration đổi hoặc xoá data |
| Preview `pr<số>` | Tự tạo theo pull request, ở gói có preview | Như staging. Xem [Preview theo pull request](/huong-dan/deploy-tu-github/#preview-theo-pull-request) |

URL mặc định của mỗi environment:

```
https://<tên-project>-<tên-environment>-<6 ký tự cuối mã workspace>.onembra.com
```

## Staging khác production ở đâu

| | Production | Staging |
|---|---|---|
| Approve | Mọi plan, kể cả không có migration | Chỉ khi migration đổi hoặc xoá data |
| Postgres | Riêng | Riêng, **không** copy data production |
| Secret, bucket, domain | Riêng | Riêng, đặt lại cho staging |
| RAM, CPU | Cỡ app theo trần RAM của workspace | Cỡ app như production |
| Giá | Không có phí database | Staging không tính phí database (trừ khi có domain riêng đã xác minh). RAM, disk, egress vẫn tính theo usage. Xem [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/#hoá-đơn-được-tính-thế-nào) |

## Tạo staging

1. Mở project → **"Tạo mới"** → **"Environment mới"**.
2. Nhập **Tên environment**, ví dụ `staging` (chữ thường, số, dấu `-`).
3. Ở **Loại environment**, chọn `staging` → **"Xác nhận tạo environment"**.

   ![Hộp thoại Tạo environment với Loại environment là staging](../../../assets/screens/staging-create.png)

4. Mở **Cài đặt → Source code** của environment mới, chọn **Repository**. Trong **"Nâng cao"**, nhập **Branch** (ví dụ `develop`) → **"Kết nối repo"**.
5. Mở **Cài đặt → Secrets**, đặt secret cho staging. Xem [Secret](/huong-dan/secret/).

Từ giờ, mỗi lần push lên branch đó, Embra build và deploy staging.

## Plan deploy là gì

Build xong, Embra tạo **plan**, một bản tóm tắt mọi thứ sẽ đổi khi deploy. Người duyệt đọc đúng plan này rồi mới quyết định, nên cái bạn duyệt là cái sẽ chạy.

```
push → build → plan → (diễn tập migration) → chờ duyệt? → deploy
```

| Phần trong plan | Nội dung |
|---|---|
| **Code mới (image)** | Image cũ và image mới |
| **Secret** | Thêm, bỏ hoặc đổi version. Không bao giờ hiện giá trị |
| **Environment variables** | Thêm, bỏ hoặc đổi. Xem [Biến môi trường](/huong-dan/bien-moi-truong/) |
| **Migration** | File chờ chạy, kết quả rehearsal trên bản copy data, thay đổi schema và **Dữ liệu có thể mất** |

Plan có migration được **rehearsal trên bản copy data** trước khi tới tay người duyệt. Nếu rehearsal fail, plan dừng với [`MIGRATION_REHEARSAL_FAILED`](/loi/#migration_rehearsal_failed) và database thật chưa bị đụng tới. Bạn sửa migration rồi push lại.

## Khi nào phải chờ duyệt

| Trường hợp | Production | Staging, preview |
|---|---|---|
| Không có migration | Chờ approve | Tự deploy |
| Migration an toàn, lock bảng lâu, hoặc không chạy trong transaction | Chờ approve | Tự deploy |
| Migration đổi hoặc xoá data | Chờ approve | Chờ approve |
| Rehearsal ước tính sẽ mất row | Chờ approve, gõ thêm `CONFIRM_MIGRATION` | Chờ approve, gõ thêm `CONFIRM_MIGRATION` |
| Migration chưa hỗ trợ | Bị từ chối, xem [`MIGRATION_UNSUPPORTED`](/loi/#migration_unsupported) | Bị từ chối |

- Migration nào thuộc nhóm nào: xem [Embra kiểm migration thế nào](/huong-dan/database-va-migration/#embra-kiểm-migration-thế-nào).
- Plan chờ duyệt có mã [`APPROVAL_REQUIRED`](/loi/#approval_required), hoặc [`MIGRATION_DATA_LOSS`](/loi/#migration_data_loss) khi rehearsal thấy sẽ mất data.

## Ai duyệt được

- **Chỉ Owner và Admin** approve được. Developer, Viewer và AI agent thì không, nhưng Developer và agent vẫn **tạo** được plan để Owner hoặc Admin duyệt.
- Người approve phải là **người thật**, tức session web login trong vòng 12 giờ. Quá 12 giờ thì login lại rồi approve ([`REAUTH_REQUIRED`](/loi/#reauth_required)).
- Token không bao giờ approve được ([`HUMAN_REQUIRED`](/loi/#human_required)): token máy (CI, agent), token `embra login` và app kết nối. `embra approve` chỉ in link console. Agent chỉ dừng ở bước tạo plan; plan đó chờ, lý do **AI agent đề xuất** (token `agent`, app kết nối), **Đề xuất qua token** (token `embra login`) hoặc **Token máy**.
- Ngoại lệ do owner bật: plan qua token tự chạy khi chỉ đổi code, từ nhánh git đang theo dõi, không migration, không quá 6 lần/giờ. Xem [Cho agent tự deploy code](/workspace/phan-quyen/#cho-agent-tự-deploy-code).

Chi tiết: [Thành viên và phân quyền](/workspace/phan-quyen/).

## Duyệt trên console

1. Mở trang **Tổng quan** của environment. Thanh plan hiện **"… thay đổi chờ áp dụng"**, hoặc mục **"Chờ bạn duyệt"** → bấm **"Xem và duyệt"**.
2. Đọc phần **Tác động** (code, secret, environment variables) và phần **Migration** (kết quả rehearsal, **Thay đổi schema**, **Dữ liệu có thể mất**).
3. Xem **Hạn duyệt** ở phần **Quyết định của bạn**.
4. Chỉ production: gõ tên environment vào ô **"Gõ {environment} để xác nhận"** (`{environment}` là tên environment).
5. Có cảnh báo mất data: gõ `CONFIRM_MIGRATION` vào ô **"Gõ CONFIRM_MIGRATION để xác nhận rủi ro dữ liệu"**.
6. Bấm **"Duyệt và deploy"**, hoặc **"Từ chối"**.

Developer mở trang này vẫn xem được plan, nhưng chỗ nút duyệt chỉ hiện **"Chỉ owner hoặc admin thực hiện được"**. Lúc đó bạn gửi link trang cho Owner hoặc Admin để họ duyệt.

:::caution[Migration làm mất data không tự undo được]
Sau khi bạn approve và migration đã chạy, không restore database về mốc trước migration đó được. Nếu cần giữ data thì export trước khi approve. Xem [`MIGRATION_DATA_LOSS`](/loi/#migration_data_loss).
:::

## Sau khi duyệt, từ chối hoặc hết hạn

| Kết quả | Chuyện gì xảy ra |
|---|---|
| **Duyệt** | Deploy vào hàng chạy: migration (nếu có), rồi bản mới chạy song song bản cũ tới khi đạt health check. Xem [Health check](/huong-dan/chuan-bi-app/#health-check) |
| **Từ chối** | Plan bị huỷ và không áp dụng gì, app đang chạy vẫn chạy bình thường. Muốn deploy tiếp thì sửa code rồi push lại để có plan mới |
| **Hết hạn** | Plan bị huỷ ([`APPROVAL_EXPIRED`](/loi/#approval_expired)). Bấm **"Build lại"** để có plan mới |
| **Có build mới** | Plan cũ do build tạo bị huỷ, để bạn không approve nhầm bản cũ. Duyệt plan mới |
| **Environment đổi trong lúc chờ** | Plan bị huỷ ([`GENERATION_CONFLICT`](/loi/#generation_conflict)), ví dụ vì vừa rollback |

| Loại plan | Hạn duyệt |
|---|---|
| **Plan production** | Hết hạn sau **24 giờ** kể từ lúc tạo |
| **Plan có migration** (cả staging) | Phụ thuộc kết quả rehearsal, dùng được **24 giờ**. Quá hạn thì không approve được, build lại để rehearsal lại |

Rollback code không cần approve. Xem [Rollback](/huong-dan/deploy-tu-github/#rollback).

## Xem thêm

- [Deploy từ GitHub](/huong-dan/deploy-tu-github/)
- [Database và migration](/huong-dan/database-va-migration/)
- [Thành viên và phân quyền](/workspace/phan-quyen/)
- [Mã lỗi: Quyền và duyệt](/loi/#quyền-và-duyệt)
