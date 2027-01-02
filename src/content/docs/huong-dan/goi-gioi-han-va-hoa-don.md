---
title: Gói, giới hạn và hoá đơn
description: Giá theo usage (phí tài khoản, database, RAM dùng thật, disk, bucket, egress), cách tính hoá đơn VND kèm ví dụ, giới hạn và chuyện gì xảy ra khi vượt, trần RAM và disk, chậm thanh toán, gói pool cũ.
sidebar:
  order: 13
---

Embra tính tiền theo thứ bạn dùng, bằng VND. Bạn nạp tiền vào số dư trước, cuối mỗi chu kỳ Embra trừ hoá đơn vào số dư đó. Giá là đúng số tiền bạn chuyển, vì Embra chưa có pháp nhân nên không cộng VAT và chưa xuất hoá đơn VAT. Cách nạp tiền: [Tài khoản, gói miễn phí và thanh toán](/huong-dan/tai-khoan-va-goi/#nạp-tiền-bằng-vietqr).

## Giá

Mọi giá là VND mỗi tháng. 1 GB = 1 GiB.

| Khoản | Giá | Tính thế nào |
|---|---|---|
| Phí tài khoản | 49.000đ | Một lần mỗi tài khoản, dù có nhiều workspace |
| Database production | 79.000đ | Mỗi database, cho database thứ 1 đến 3. Từ database thứ 4: 49.000đ. Tính theo số giờ database tồn tại |
| RAM | 260.000đ / GiB | RAM dùng thật, không phải RAM đặt trước. Xem bên dưới |
| Database disk | 8.000đ / GB | Dung lượng database đo thật |
| Bucket | 3.500đ / GB | Dung lượng bucket |
| Băng thông (egress) | 1 TB đầu miễn phí | Mỗi tài khoản mỗi tháng. Vượt 1 TB: 200đ / GB |
| Staging, preview, fork database | 0đ phí database | Khi environment không có domain riêng đã xác minh. Có thì tính như production |
| CPU | 0đ | Không tính tiền |

Bảng giá gốc: [embra.cloud/bang-gia](https://embra.cloud/bang-gia/).

## Hoá đơn được tính thế nào

Hoá đơn = phí tài khoản + database + RAM, cộng disk, bucket và egress nếu bạn dùng.

| Khoản | Cách tính |
|---|---|
| Database | Phí tháng chia theo giờ database tồn tại. Database chạy 10 ngày trong chu kỳ 30 ngày trả 10/30 của 79.000đ. Giờ lẻ tính tròn một giờ |
| RAM | Mỗi ngày Embra đo RAM các service của bạn và lấy mức trung bình của cả ngày. Tiền RAM = trung bình các ngày trong chu kỳ × 260.000đ mỗi GiB. Ngày đo được dưới 80% thời gian thì lấy mức thấp hơn giữa ngày đó và trung bình các ngày đo đủ. Workspace không có ngày nào đo đủ thì RAM của workspace đó tính 0đ. Chu kỳ bắt đầu trước 01/01/2027 dùng p95 của ngày thay cho trung bình |
| Disk, bucket | Dung lượng đo thật × giá mỗi GB |
| Egress | Phần vượt 1 TB trong tháng × 200đ mỗi GB |
| Staging, preview, fork | Không có phí database, trừ khi environment có domain riêng đã xác minh: từ lúc xác minh, Embra tính như production theo giờ |

RAM, disk, egress và bucket tính cho mọi workspace, kể cả preview và fork.

Từ gói miễn phí chuyển sang thì chu kỳ bắt đầu từ ngày bạn nạp tiền. Từ gói dùng thử thì chu kỳ bắt đầu từ ngày hết dùng thử. Chưa từng nạp tiền thì hết dùng thử workspace bị tạm dừng, không tính tiền, và chu kỳ bắt đầu từ ngày bạn nạp: xem [Gói dùng thử](/huong-dan/tai-khoan-va-goi/#chưa-từng-nạp-tiền). Nếu bạn đã từng có workspace và giờ mở workspace mới thì chu kỳ bắt đầu từ ngày mở. Để xem số đang phát sinh, mở **"Thanh toán"** và đọc thẻ **"Dự kiến tháng này"**. Đây là ước tính từ usage đã đo, hoá đơn thật theo usage cuối chu kỳ.

### Ví dụ: app nhỏ

1 database chạy trọn tháng, RAM dùng thật 0,15 GiB, database 0,5 GB, egress dưới 1 TB.

| Dòng | Cách tính | Số tiền |
|---|---|---|
| Phí tài khoản | | 49.000đ |
| Database | 1 × 79.000đ | 79.000đ |
| RAM | 0,15 × 260.000đ | 39.000đ |
| Disk | 0,5 × 8.000đ | 4.000đ |
| **Tổng** | | **171.000đ** |

### Ví dụ: agency 10 dự án

10 database chạy trọn tháng, RAM dùng thật 1,5 GiB, database 10 GB, không có bucket, egress dưới 1 TB.

| Dòng | Cách tính | Số tiền |
|---|---|---|
| Phí tài khoản | | 49.000đ |
| Database | 3 × 79.000đ + 7 × 49.000đ | 580.000đ |
| RAM | 1,5 × 260.000đ | 390.000đ |
| Disk | 10 × 8.000đ | 80.000đ |
| **Tổng** | | **1.099.000đ** |

Hai ví dụ lấy từ bảng giá, không trừ khuyến mãi. Hoá đơn thật theo usage đo được.

## Giới hạn

| Mục | Tối đa | Khi vượt |
|---|---|---|
| Worker | 2 | Không tạo được plan deploy |
| Cron | 5 | Không tạo được plan deploy |
| Domain riêng | 5 | Thêm domain bị từ chối |
| Preview theo PR | 1 | PR mới không có preview |

- Thao tác vượt giới hạn trên console, CLI hay API bị từ chối với [`QUOTA_EXCEEDED`](/loi/#quota_exceeded), và message ghi rõ giới hạn nào. Embra từ chối trước khi làm, nên app và data đang chạy không bị ảnh hưởng.
- Domain được đếm chung cho mọi environment của workspace, và `shop.vn` với `www.shop.vn` là hai domain.
- Gói miễn phí và gói dùng thử có giới hạn riêng: xem [Gói miễn phí](/huong-dan/tai-khoan-va-goi/#gói-miễn-phí) và [Gói dùng thử](/huong-dan/tai-khoan-va-goi/#gói-dùng-thử).

## Trần RAM và disk

Trần là mức tối đa bạn cho phép, không phải giá. Bạn vẫn trả theo usage đo được, nên đặt trần cao không tốn thêm khi app không dùng tới. Chỉnh ở **Cài đặt** → **"Tài nguyên"**.

| Mục | Trần | Đổi được |
|---|---|---|
| RAM mỗi app service | 128 MiB tới 2 GiB, bước 64 MiB | Tăng và giảm. App production mới bắt đầu ở 512 MiB |
| RAM Postgres | Tới 2 GiB | Chỉ tăng, không restart |
| Disk Postgres | Tới 50 GB | Chỉ tăng, không restart |

- Máy hết chỗ thì yêu cầu bị từ chối với [`CAPACITY_UNAVAILABLE`](/loi/#capacity_unavailable).
- Đặt trần app thấp hơn mức app đang dùng thì app có thể bị tắt vì hết RAM (OOM). Console cảnh báo trước khi bạn xác nhận.
- Postgres đang chạy chưa giảm RAM hay disk được: [Đổi cỡ database](/huong-dan/database/#đổi-cỡ-database).

## Nếu số dư thấp hoặc chậm thanh toán

Hết số dư giữa chu kỳ thì Embra không dừng gì cả. Embra gửi email khi số dư thấp và khi hết, để bạn kịp nạp thêm trước ngày trừ hoá đơn.

Hoá đơn cuối chu kỳ không đủ số dư để trừ thì thành hoá đơn quá hạn, và Embra áp dụng thang quá hạn trong [Điều khoản](https://embra.cloud/terms/#goi):

- Chưa tạo database production mới, chưa tăng cỡ app hay database được cho tới khi trả xong. Giảm thì vẫn được.
- Embra không tự động tạm ngưng. Nếu đội Embra tạm ngưng thì báo trước qua email; app dừng, database và backup vẫn chạy.
- Database và backup không bao giờ bị dừng vì tiền.

## Gói cũ (pool)

Workspace đang dùng gói pool, Start, Build hoặc Grow giữ nguyên giá đã trả tới hết kỳ đã trả. Các gói này không bán cho tài khoản mới. Quy định đầy đủ ở [Điều khoản, mục 4](https://embra.cloud/terms/#goi). Dưới đây là phần tóm tắt.

| Mục | Gói pool |
|---|---|
| Mức gợi ý | **Khởi đầu** 768 MiB RAM + 3 GB disk, 249.000đ mỗi tháng. **Tăng trưởng** 2,5 GiB + 15 GB, 649.000đ mỗi tháng. Gồm Bảo hiểm dữ liệu |
| Tự chọn | RAM 20.000đ mỗi 128 MiB (từ 512 MiB), disk 10.000đ mỗi GB (từ 1 GB, tối đa 50 GB). Bảo hiểm dữ liệu 99.000đ, một lần mỗi tài khoản thanh toán. Mỗi dòng làm tròn xuống 1.000đ |
| Quá hạn 14 ngày | Embra có thể tạm ngưng workspace sau khi báo trước ít nhất 3 ngày làm việc qua email |

### Pool chia thế nào

| Phần | Lấy từ pool |
|---|---|
| App production | RAM theo cỡ app. Mỗi worker chiếm thêm một phần bằng cỡ đó. Cron không tính |
| Staging, preview | RAM của pool, không tính tiền riêng |
| Postgres mới | 1,5 GB disk |
| Mỗi bucket | 512 MiB disk |

- Deploy không làm app chiếm thêm pool thì luôn được chấp nhận, kể cả hotfix hay rollback lúc pool đang bị vượt.
- Pool không đủ thì bạn giảm cỡ app khác ở **Cài đặt** → **"Tài nguyên"**, hoặc tăng pool.

### Tăng, giảm pool

Chỉ **Owner** đổi được pool, ở **"Thanh toán"** → **"Pool của workspace"** → **"Đổi pool"**. Console báo số tiền trước khi bạn xác nhận.

| | **"Tăng pool"** | **"Giảm pool"** |
|---|---|---|
| Có hiệu lực | Khi đã trả đủ. Số dư được trừ trước | Ngay |
| Tiền | Phần theo ngày từ hôm nay tới hết kỳ, làm tròn xuống 1.000đ. Kỳ 31 ngày, ngày 17 thêm 256 MiB RAM (40.000đ mỗi tháng) thì trả 19.000đ | Phần chưa dùng từ ngày mai tới hết kỳ, làm tròn lên, vào số dư |
| Bị từ chối khi | Máy không đủ chỗ ([`CAPACITY_UNAVAILABLE`](/loi/#capacity_unavailable)); tiền đã về thì nằm trong số dư | Pool mới nhỏ hơn cỡ đã cấp cho app và Postgres |

- Embra chưa cho tăng và giảm cùng lúc, nên bạn đổi lần lượt từng việc.
- Mã chuyển khoản của đơn tăng pool dùng được tới hết kỳ. Tiền về sau đó hoặc chưa đủ thì vào số dư, pool không đổi.
- Hoá đơn quá hạn không chặn việc tăng hay giảm pool.

## Xem thêm

- [Tài khoản, gói miễn phí và thanh toán](/huong-dan/tai-khoan-va-goi/)
- [Mời thành viên và làm việc với agency](/workspace/thanh-vien-va-agency/)
- [`QUOTA_EXCEEDED`](/loi/#quota_exceeded)
- [Bảng giá](https://embra.cloud/bang-gia/) và [Điều khoản](https://embra.cloud/terms/)
