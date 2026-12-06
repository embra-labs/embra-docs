---
title: Gói, giới hạn và hoá đơn
description: Gói pool (Khởi đầu, Tăng trưởng, tự chọn RAM và disk), Bảo hiểm dữ liệu, giới hạn và chuyện gì xảy ra khi vượt, cách tính hoá đơn VND kèm ví dụ, tăng giảm pool, chậm thanh toán.
sidebar:
  order: 13
---

Mỗi workspace mua một **pool** RAM và disk, trả theo tháng bằng VND. App production, Postgres, staging, preview và bucket của workspace cùng dùng chung pool đó. Giá là đúng số tiền bạn chuyển, vì Embra chưa có pháp nhân nên không cộng VAT và chưa xuất hoá đơn VAT. Các bước mua: [Tài khoản, dùng thử và thanh toán](/huong-dan/tai-khoan-va-goi/#chọn-gói-và-thanh-toán).

## Giá

| Mức gợi ý | RAM | Disk | Mỗi tháng |
|---|---|---|---|
| **Khởi đầu** | 768 MiB | 3 GB | 249.000đ |
| **Tăng trưởng** | 2,5 GiB | 15 GB | 649.000đ |
| **Lớn** | 6 GiB | 50 GB | Bán khi máy còn chỗ, email hello@embra.cloud |

Giá ở trên đã gồm Bảo hiểm dữ liệu. Nếu cần cỡ khác thì bạn tự chọn:

| Dòng | Giá mỗi tháng | Quy tắc |
|---|---|---|
| RAM | 20.000đ mỗi 128 MiB | Từ 512 MiB. 1 vCPU mỗi GiB. Trên 2,5 GiB thì chỉ bán khi máy còn chỗ, nên email hello@embra.cloud trước |
| Disk | 10.000đ mỗi GB | Từ 1 GB. Console bán tối đa 50 GB mỗi workspace; cần hơn thì email hello@embra.cloud. 1 GB = 1 GiB |
| **Bảo hiểm dữ liệu** | 99.000đ | Một lần mỗi tài khoản thanh toán, dù có nhiều workspace gói pool. Chỉ tính khi còn ít nhất một workspace gói pool đang chạy |

Mỗi dòng làm tròn xuống 1.000đ. Bảng giá và máy tính: [embra.cloud/bang-gia](https://embra.cloud/bang-gia/).

## Pool chia thế nào

| Phần | Lấy từ pool |
|---|---|
| App production | RAM theo cỡ app. Mỗi worker chiếm thêm một phần bằng cỡ đó. Cron không tính |
| Staging, preview | RAM của pool, không tính tiền riêng |
| Postgres mới | 1,5 GB disk |
| Mỗi bucket | 512 MiB disk |

- Deploy không làm app chiếm thêm pool thì luôn được chấp nhận, kể cả hotfix hay rollback lúc pool đang bị vượt.
- Nếu pool không đủ, bạn giảm cỡ app khác ở **Cài đặt** → **"Tài nguyên"**, hoặc tăng pool.
- Postgres đang chạy tăng được RAM và disk trong phần còn trống của pool mà không restart: [Đổi cỡ database](/huong-dan/database/#đổi-cỡ-database). Chưa giảm được.

## Giới hạn

| Mục | Tối đa | Khi vượt |
|---|---|---|
| Worker | 2 | Không tạo được plan deploy |
| Cron | 5 | Không tạo được plan deploy |
| Domain riêng | 5 | Thêm domain bị từ chối |
| Preview theo PR | 1 | PR mới không có preview |
| Dung lượng bucket | Phần disk đã cấp cho bucket | App ghi vượt nhận lỗi từ S3 |

- Thao tác vượt giới hạn trên console, CLI hay API bị từ chối với [`QUOTA_EXCEEDED`](/loi/#quota_exceeded), và message ghi rõ giới hạn nào. Embra từ chối trước khi làm, nên app và data đang chạy không bị ảnh hưởng.
- Domain được đếm chung cho mọi environment của workspace, và `shop.vn` với `www.shop.vn` là hai domain.
- Gói còn giới hạn **số database cho app production**. Nếu vượt thì thao tác bị từ chối với `QUOTA_EXCEEDED`, và message ghi con số giới hạn.
- Gói dùng thử: xem [Gói dùng thử](/huong-dan/tai-khoan-va-goi/#gói-dùng-thử).

## Hoá đơn được tính thế nào

| Quy tắc | Chi tiết |
|---|---|
| Dòng | RAM, disk, Bảo hiểm dữ liệu, mỗi khoản một dòng. Tổng = cộng các dòng |
| Kỳ thanh toán | Bắt đầu từ ngày pool kích hoạt (ngày tiền về), lặp lại đúng ngày đó mỗi tháng |
| Trả theo tháng | Hoá đơn tạo vào ngày đầu kỳ, hạn thanh toán 7 ngày |
| Trả trước | Gói pool chưa có trả trước 3, 6, 12 tháng |
| Credit khuyến mãi | Trừ trước số dư, tối đa bằng phần pool, không trừ Bảo hiểm dữ liệu |

Để xem hoá đơn, mở menu tài khoản → **"Thanh toán"** → mục **"Hoá đơn"**, rồi mở **"Chi tiết"** để xem từng dòng.

### Ví dụ: tháng đầu gói Khởi đầu

| Dòng | Cách tính | Số tiền |
|---|---|---|
| RAM 768 MiB | 6 × 20.000đ | 120.000đ |
| Disk 3 GB | 3 × 10.000đ | 30.000đ |
| Bảo hiểm dữ liệu | | 99.000đ |
| **Tổng** | | **249.000đ** |

Pool kích hoạt khi 249.000đ về tài khoản Embra. Từ lúc đó workspace hết hạn dùng thử, app và data giữ nguyên.

### Ví dụ: tăng pool giữa kỳ

Kỳ 01/12–31/12/2026 (31 ngày). Ngày 17/12, Owner thêm 256 MiB RAM (2 × 20.000đ = 40.000đ mỗi tháng).

| Bước | Cách tính | Kết quả |
|---|---|---|
| Số ngày còn lại, tính cả hôm nay | 17/12 tới hết 31/12 | 15 ngày |
| Theo ngày | 40.000 × 15 / 31 | 19.354đ |
| **Trả ngay** | làm tròn xuống 1.000đ | **19.000đ** |
| Phần lẻ | | 354đ, tính vào hoá đơn kỳ sau |

Pool tăng khi 19.000đ về. Nếu cũng ngày 17/12 bạn giảm lại 256 MiB, phần chưa dùng tính từ ngày mai: 40.000 × 14 / 31, làm tròn lên thành 18.065đ vào số dư.

## Tăng, giảm pool

Chỉ **Owner** đổi được pool, ở **"Thanh toán"** → **"Pool của workspace"** → **"Đổi pool"**. Console báo số tiền trước khi bạn xác nhận.

| | **"Tăng pool"** | **"Giảm pool"** |
|---|---|---|
| Có hiệu lực | Khi đã trả đủ. Số dư được trừ trước | Ngay |
| Tiền | Phần theo ngày từ hôm nay tới hết kỳ, làm tròn xuống 1.000đ | Phần chưa dùng từ ngày mai tới hết kỳ, làm tròn lên, vào số dư |
| Bị từ chối khi | Máy không đủ chỗ ([`CAPACITY_UNAVAILABLE`](/loi/#capacity_unavailable)); tiền đã về thì nằm trong số dư | Pool mới nhỏ hơn cỡ đã cấp cho app và Postgres |

- Embra chưa cho tăng và giảm cùng lúc, nên bạn đổi lần lượt từng việc.
- Mã chuyển khoản của đơn tăng pool dùng được tới hết kỳ. Tiền về sau đó hoặc chưa đủ thì vào số dư, pool không đổi.
- Hoá đơn quá hạn không chặn việc tăng hay giảm pool.
- Dung lượng một Postgres đã tạo không giảm được.

## Thanh toán bằng cách nào

Embra chỉ nhận **chuyển khoản ngân hàng qua VietQR**, bạn không cần thẻ tín dụng. Mỗi hoá đơn có mã QR, số tiền và nội dung chuyển khoản.

Nếu bạn chuyển dư, giảm pool hoặc xoá workspace giữa kỳ thì phần tiền đó thành **số dư** và tự trừ vào hoá đơn sau. Muốn nhận lại số dư bằng chuyển khoản thì email hello@embra.cloud.

## Nếu chậm thanh toán

:::caution[Tạm ngưng khi quá hạn 14 ngày]
Hoá đơn quá hạn 14 ngày thì Embra có thể tạm ngưng workspace, sau khi báo trước ít nhất 3 ngày làm việc qua email. Khi tạm ngưng: app dừng chạy, workspace chỉ xem được và không export được; data và backup được giữ nguyên. Workspace mở lại khi Embra nhận đủ tiền. Chi tiết ở [Điều khoản, mục 4 và 7](https://embra.cloud/terms/#goi).
:::

## Xem thêm

- [Tài khoản, dùng thử và thanh toán](/huong-dan/tai-khoan-va-goi/)
- [Mời thành viên và làm việc với agency](/workspace/thanh-vien-va-agency/)
- [`QUOTA_EXCEEDED`](/loi/#quota_exceeded)
- [Bảng giá](https://embra.cloud/bang-gia/) và [Điều khoản](https://embra.cloud/terms/)
