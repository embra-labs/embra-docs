---
title: Tài khoản, gói miễn phí và thanh toán
description: Login, gói miễn phí và hạn mức, nạp tiền bằng VietQR, gói pool cũ.
sidebar:
  order: 1
---

## Đăng nhập

Vào console và bấm **"Đăng nhập bằng GitHub"**. Ở lần login đầu tiên, Embra tạo cho bạn một workspace [gói miễn phí](#gói-miễn-phí), và bạn là Owner của workspace đó.

| Quy tắc | Chi tiết |
|---|---|
| Tuổi account GitHub | Ít nhất **30 ngày**. Account mới hơn: gửi username GitHub tới hello@embra.cloud để được mở riêng |
| Chỗ miễn phí | Số workspace mới mỗi ngày và tổng số app miễn phí có giới hạn |
| **"Đăng nhập bằng Google"** | Chỉ cho người được mời vào workspace có sẵn. Google không tạo workspace miễn phí. Account Google không còn workspace nào thì mở được workspace mới, tính theo usage ngay từ đầu |
| Email GitHub đang có lời mời | Bạn vào thẳng workspace đó và **không** nhận workspace miễn phí |

Gặp **"Chưa vào được Embra"**? Có ba khả năng:

- Bạn login Google bằng email chưa được mời. Nhờ Owner mời đúng email đó.
- Account GitHub chưa đủ 30 ngày.
- Hôm nay đã hết chỗ miễn phí. Bạn thử lại vào hôm sau.

Cần giúp thì email hello@embra.cloud.

## Gói miễn phí

Gói này không hết hạn và không cần thẻ.

| Mục | Hạn mức |
|---|---|
| App | 3 app, mỗi app tối đa 512 MB RAM |
| Postgres | Mỗi app 1 database, mỗi database 500 MB |
| Database kiểu Supabase | 1 trong 3 app. Xem [Chuyển app Supabase sang Embra](/chuyen-nha/tu-supabase/) |
| Giờ chạy | 500 giờ mỗi tháng, dùng chung cho mọi app. Lúc app ngủ không tính |
| Băng thông | 5 GB mỗi tháng, dùng chung |
| Tự ngủ | Sau 5 phút không có request, không tắt được. Xem [Tự ngủ](/huong-dan/tu-ngu/) |
| Domain riêng, preview theo PR, worker, cron | Không có |

Xem đã dùng bao nhiêu ở menu tài khoản → **"Thanh toán"**.

### Khi hết hạn mức

- **Giờ chạy hoặc băng thông:** app tạm dừng tới đầu tháng sau rồi tự chạy lại. Data và backup giữ nguyên, bạn vẫn export được. Embra gửi email khi bạn dùng tới 80% và khi app tạm dừng.
- **Database vượt 500 MB:** database chuyển sang chỉ đọc, nên app đọc được nhưng lệnh ghi báo lỗi `cannot execute … in a read-only transaction`. Với database kiểu Supabase, ghi qua REST trả mã 405 kèm câu lỗi đó, còn đăng nhập, upload file và Realtime vẫn chạy. Xem cách ghi lại được ở [Dọn database](#dọn-database). Embra đo dung lượng 5 phút một lần.

### Dọn database

Xoá dòng thì Postgres giữ chỗ trống đó trong bảng, nên dung lượng chưa giảm ngay. Muốn giảm thì phải nén lại bảng. Trong console, mở database rồi xem phần **Dung lượng**:

1. Bấm **Mở ghi 60 phút**, nếu database đang chỉ đọc.
2. Xoá bớt dữ liệu từ app của bạn, hoặc bằng một migration.
3. Bấm **Dọn database**. Embra nén từng bảng bằng `VACUUM FULL`. Bảng đang nén bị khoá, nên app phải chờ cả khi đọc lẫn khi ghi bảng đó. Embra đo thử một database 565 MB đã xoá 90% số dòng của bảng lớn nhất: nén mất 2 phút, còn 73 MB.

Dung lượng xuống dưới 500 MB thì database ghi bình thường trở lại. Hết 60 phút mà vẫn vượt thì database lại chuyển sang chỉ đọc.

Mỗi environment bấm được 6 lần trong 24 giờ, tính cả hai nút. Bảng đang có transaction giữ khoá thì Embra bỏ qua và báo lại, bạn dọn thêm lần nữa sau.

### Chuyển sang trả tiền

[Nạp tiền](#nạp-tiền-bằng-vietqr) một lần là workspace chuyển sang [giá theo usage](/huong-dan/goi-gioi-han-va-hoa-don/), tính từ ngày nạp. App và data giữ nguyên, app đang tạm dừng thì chạy lại sau vài phút. Chưa nạp thì Embra không tính tiền.

## Gói dùng thử

Dành cho workspace tạo trước khi có gói miễn phí.

| Mục | Dùng thử |
|---|---|
| Thời hạn | 14 ngày |
| Số lần | **Một lần mỗi account** |
| App | 1 project, 1 environment (production) |
| Postgres | 1 |
| Domain riêng, preview theo PR, cron | Không có |

Banner **"Dùng thử tới DD/MM · sau đó tính theo usage"** cho biết ngày hết dùng thử.

Hết 14 ngày, chuyện gì xảy ra tuỳ việc bạn đã nạp tiền lần nào chưa.

### Đã nạp tiền ít nhất một lần

Workspace vẫn chạy và chuyển sang [giá theo usage](/huong-dan/goi-gioi-han-va-hoa-don/). App và data giữ nguyên, Embra không xoá gì. Chu kỳ thanh toán đầu tiên bắt đầu từ ngày hết dùng thử.

- Embra gửi email 72 giờ trước: "Dùng thử của <workspace> hết ngày DD/MM — sau đó tính theo usage".
- Không muốn bị tính tiền thì xoá workspace trước ngày đó. Cần lấy data thì export ở **Cài đặt → Dữ liệu → Export**.

### Chưa từng nạp tiền

Workspace bị tạm dừng. Embra không tính tiền và không lập hoá đơn.

- Embra gửi email ít nhất 7 ngày trước ngày tạm dừng. Email chưa gửi được thì workspace chưa bị tạm dừng.
- Khi tạm dừng: app dừng và không truy cập được từ Internet. Database và backup vẫn chạy, data giữ 30 ngày.
- Trong 30 ngày đó bạn chỉ làm được ba việc: [nạp tiền](#nạp-tiền-bằng-vietqr), export data, hoặc xoá workspace.
- Nạp tiền thì app chạy lại trong khoảng 10 phút. Embra tính theo usage từ ngày nạp, không tính những ngày bị tạm dừng.
- Hết 30 ngày mà chưa nạp thì Embra xoá workspace và toàn bộ data.
- Workspace tạo trước 08/12/2026 vẫn dùng thử 7 ngày theo [Điều khoản, mục 3](https://embra.cloud/terms/#dung-thu).

## Workspace mới sau khi workspace cũ kết thúc

Bạn đã từng có workspace và nó đã kết thúc (bạn tự xoá, hoặc gói cũ hết hạn) thì lần mở workspace mới Embra không cho dùng thử lần hai. Workspace mới chạy thẳng theo usage, và dùng lại tài khoản usage cũ của bạn nếu có. Chu kỳ thanh toán bắt đầu từ ngày bạn mở workspace.

- Workspace cũ bị tạm dừng vì hết dùng thử mà chưa nạp tiền: workspace mới cũng bị tạm dừng ngay, cho tới khi bạn nạp tiền.

- Data của workspace đã xoá không restore lại được.

## Nạp tiền bằng VietQR

Chỉ **Owner** nạp được, và chỉ trên browser. Embra nhận chuyển khoản ngân hàng, không cần thẻ.

1. Mở menu tài khoản → **"Thanh toán"**.
2. Ở thẻ **"Dự kiến tháng này"**, bấm **"Nạp tiền"**. Workspace đang tạm dừng vì hết dùng thử thì thẻ này tên là **"Số dư"**.
3. Chọn nhanh một mức **"Nạp {số tiền}"**, hoặc nhập vào ô **"Số tiền (₫)"**. Console ghi giới hạn: từ 100.000 ₫ đến 500.000.000 ₫.
4. Bấm **"Tạo mã QR"**.
5. Quét mã bằng app ngân hàng, hoặc chuyển khoản tay đúng **số tiền** và **nội dung chuyển khoản** hiển thị (có nút **"Chép"**).
6. Chờ console hiện **"Đã nhận tiền"**, rồi bấm **"Đóng"**.

- Thường dưới một phút Embra tự xác nhận, tiền vào số dư. Nếu hệ thống chưa tự xác nhận được thì đội Embra xác nhận tay trong giờ làm việc.
- Cuối mỗi chu kỳ, Embra trừ hoá đơn vào số dư. Số dư thấp hoặc hết thì Embra gửi email, và không dừng gì giữa chu kỳ. Chi tiết: [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/#nếu-số-dư-thấp-hoặc-chậm-thanh-toán).
- Muốn nhận lại số dư chưa dùng bằng chuyển khoản thì email hello@embra.cloud.
- Admin xem được billing nhưng không nạp tiền được. Xem [Thành viên và phân quyền](/workspace/phan-quyen/).

## Gói pool cũ

Workspace đang trả phí theo gói pool chọn và đổi gói như sau. Gói pool không bán cho tài khoản mới.

### Chọn gói và thanh toán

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


### Đổi pool khi đã trả phí

Mở **"Thanh toán"** → **"Pool của workspace"** → **"Đổi pool"**, chỉnh RAM hoặc disk, rồi bấm **"Tăng pool"** hoặc **"Giảm pool"**. Console ghi số tiền trước khi bạn xác nhận.

- **Tăng pool:** bạn trả phần theo ngày từ hôm nay tới hết kỳ. Pool tăng khi tiền về, và nếu số dư đủ thì tăng ngay.
- **Giảm pool:** áp dụng ngay, và phần chưa dùng được cộng vào số dư.

Quy tắc và ví dụ số tiền: [Tăng, giảm pool](/huong-dan/goi-gioi-han-va-hoa-don/#tăng-giảm-pool). Quy định đầy đủ: [Điều khoản, mục 4](https://embra.cloud/terms/#goi).
