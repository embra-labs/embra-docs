---
title: Tài khoản, dùng thử và thanh toán
description: Login, gói dùng thử 7 ngày, chọn gói trả phí, thanh toán bằng VietQR.
sidebar:
  order: 1
---

## Đăng nhập

Vào console và bấm **"Đăng nhập bằng GitHub"**. Ở lần login đầu tiên, Embra tạo cho bạn một **workspace dùng thử** mang tên account GitHub, và bạn là Owner của workspace đó.

| Quy tắc | Chi tiết |
|---|---|
| Tuổi account GitHub | Ít nhất **30 ngày**. Account mới hơn: gửi username GitHub tới hello@embra.cloud để được mở riêng |
| Lượt dùng thử | Số lượt dùng thử mới mỗi ngày có giới hạn |
| **"Đăng nhập bằng Google"** | Chỉ cho người được mời vào workspace có sẵn. Google không tạo workspace dùng thử |
| Email GitHub đang có lời mời | Bạn vào thẳng workspace đó và **không** nhận gói dùng thử |

Gặp **"Chưa vào được Embra"**? Có ba khả năng:

- Bạn login Google bằng email chưa được mời. Nhờ Owner mời đúng email đó.
- Account GitHub chưa đủ 30 ngày.
- Hôm nay đã hết lượt dùng thử. Bạn thử lại vào hôm sau.

Cần giúp thì email hello@embra.cloud.

## Gói dùng thử

| Mục | Dùng thử |
|---|---|
| Thời hạn | 7 ngày |
| Số lần | **Một lần mỗi account** |
| App | 1 project, 1 environment (production) |
| Postgres | 1 |
| Domain riêng, preview theo PR, cron | Không có |

Banner **"Dùng thử · xoá sau N ngày"** cho bạn biết còn bao nhiêu ngày.

:::caution[Hết 7 ngày là xoá]
Khi hết hạn, mọi thao tác bị chặn, kể cả xem. Sau đó **toàn bộ workspace bị xoá**, gồm app, database và backup. Nếu bạn chưa chọn gói thì không có thời gian ân hạn. Nếu bạn đã chọn gói trước khi hết hạn thì Embra giữ workspace thêm **72 giờ** để chờ tiền về, và Owner vẫn thấy mã chuyển khoản và QR trên màn hình hết hạn.

Muốn giữ app thì **chọn gói và chuyển khoản trước khi hết hạn**. Embra gửi cảnh báo 24 giờ trước. Nếu bạn chỉ cần lấy data thì export ở **Cài đặt → Dữ liệu → Export** trước thời hạn.
:::

## Sau khi workspace bị xoá

Khi mọi workspace của bạn đã bị xoá (bạn tự xoá, hoặc dùng thử hết hạn và bị dọn), lần login sau Embra mở cho bạn một workspace **"Chưa có gói"** và bạn là Owner. Embra không cho dùng thử lần hai.

- Workspace "Chưa có gói" không tạo được project, environment hay fork: lỗi [`PLAN_REQUIRED`](/loi/#plan_required).
- Bạn chọn gói và chuyển khoản như hướng dẫn bên dưới. Khi tiền về, gói có hiệu lực và bạn tạo project được ngay.
- Data của workspace đã xoá không khôi phục lại được.

## Chọn gói và thanh toán

Chỉ **Owner** chọn gói được, và chỉ trên browser.

1. Bấm **"Chọn gói"** trên banner dùng thử, hoặc mở menu tài khoản → **"Thanh toán"**.
2. Ở thẻ **"Gói pool"**, chọn một **"Mức gợi ý"** (**Khởi đầu**, **Tăng trưởng**), hoặc chỉnh RAM và disk ở **"Tự chọn RAM và disk"**. Console hiện từng dòng giá và **"Tổng"**. Giá và giới hạn: [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/).
3. Bấm **"Chọn gói pool này"**.
4. Ở hộp **"Xác nhận gói pool"**, có thể ghi tên người hoặc công ty trên hoá đơn. Embra chưa có pháp nhân nên chưa xuất hoá đơn VAT.
5. Bấm **"Xác nhận và lấy mã VietQR"**.
6. Quét mã bằng app ngân hàng, hoặc chuyển khoản tay đúng **số tiền** và **nội dung chuyển khoản** hiển thị (có nút **"Chép"**).

![Thẻ Gói pool: mức gợi ý Khởi đầu, Tăng trưởng, Lớn, chỉnh RAM và disk, từng dòng giá và Tổng](../../../assets/screens/tai-khoan-chon-goi.png)

- Pool kích hoạt khi Embra nhận đủ tiền. Từ lúc đó workspace không còn hạn dùng thử, và app cùng data giữ nguyên.
- Nếu lúc tiền về mà máy đã đầy, tiền nằm trong số dư và Embra tự thử lại. Xem [`CAPACITY_UNAVAILABLE`](/loi/#capacity_unavailable).
- Nếu hệ thống chưa tự xác nhận được thanh toán, đội Embra xác nhận tay trong giờ làm việc.
- Trạng thái hoá đơn ở mục **"Hoá đơn"**: Chưa thanh toán, Đang đối soát, Đã thanh toán hoặc Quá hạn.
- Admin xem được billing nhưng không chọn gói hay thanh toán được. Xem [Thành viên và phân quyền](/workspace/phan-quyen/).

## Đổi pool khi đã trả phí

Mở **"Thanh toán"** → **"Pool của workspace"** → **"Đổi pool"**, chỉnh RAM hoặc disk, rồi bấm **"Tăng pool"** hoặc **"Giảm pool"**. Console ghi số tiền trước khi bạn xác nhận.

- **Tăng pool:** bạn trả phần theo ngày từ hôm nay tới hết kỳ. Pool tăng khi tiền về, và nếu số dư đủ thì tăng ngay.
- **Giảm pool:** áp dụng ngay, và phần chưa dùng được cộng vào số dư.

Quy tắc và ví dụ số tiền: [Tăng, giảm pool](/huong-dan/goi-gioi-han-va-hoa-don/#tăng-giảm-pool). Quy định đầy đủ: [Điều khoản, mục 4](https://embra.cloud/terms/#goi).
