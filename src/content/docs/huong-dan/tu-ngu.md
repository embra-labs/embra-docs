---
title: Tự ngủ khi không có request
description: Bật tự ngủ cho staging và preview, app dậy mất bao lâu, app nào không tự ngủ, và tiền RAM tính thế nào.
sidebar:
  order: 10
---

Staging và preview thường chỉ có người vào vài lần một ngày. Khi bật tự ngủ, environment không có request trong 5 phút thì app và database ngừng dùng RAM, còn dữ liệu giữ nguyên. Có request mới thì environment tự dậy rồi trả lời request đó.

Tự ngủ mặc định tắt. Production không tự ngủ.

## Bật tự ngủ

Owner, Admin và Developer bật được.

1. Mở environment staging hoặc preview → **Cài đặt** → **Automation**.
2. Bật **Tự ngủ sau 5 phút không có request**.

Hoặc dùng CLI:

```bash
embra env auto-sleep <project>/<env> on
```

Khi environment ngủ, console hiện **Sleeping** ở app và Postgres.

## Request đầu tiên chờ bao lâu

Embra giữ request lại cho tới khi app dậy, nên người dùng thấy trang tải chậm hơn chứ không thấy lỗi.

| Environment đã ngủ | Request đầu tiên |
|---|---|
| Dưới 7 ngày | Khoảng 1–2 giây, đo ngày 31/12/2026 với app nhỏ và với environment Supabase |
| Từ 7 ngày | App và database khởi động lại từ đầu, nên lâu bằng một lần app start. Environment Supabase mất khoảng 15 giây |

Quá 25 giây mà app chưa dậy thì trình duyệt hiện trang "Ứng dụng đang khởi động" và tự tải lại. Client gọi API thì nhận HTTP `503` kèm `Retry-After: 3`.

## Khi nào không ngủ

- App có worker hoặc cron. Hai loại này chạy nền, ngủ thì chúng dừng theo.
- Đang có kết nối mở, ví dụ WebSocket.
- Đang deploy, backup hoặc có thao tác khác chưa xong.
- Đã ngủ 6 lần trong một giờ. Embra để app thức tới khi qua giờ đó.
- App deploy lần cuối trước 31/12/2026. Deploy lại một lần là được.

Bot cũng đánh thức app như người thật, nên một URL công khai có thể dậy nhiều lần dù bạn không vào.

## App cần lưu ý gì

- Việc hẹn giờ trong process web (`setInterval`, `node-cron`, Celery beat) dừng khi app ngủ. Cần chạy đúng giờ thì khai cron hoặc worker, khi đó environment không ngủ nữa.
- Kết nối tới Postgres của Embra còn nguyên sau khi dậy. Còn kết nối tới dịch vụ bên ngoài thì có thể đã bị bên kia đóng, nên app cần tự kết nối lại.
- Dữ liệu trong RAM còn nếu ngủ dưới 7 ngày. Đừng dựa vào điều này: deploy hay restart vẫn làm mất như thường.

## Tiền RAM

RAM tính theo mức trung bình cả ngày, mà lúc ngủ RAM gần như bằng 0, nên bạn trả theo thời gian environment thức. Ví dụ app và database dùng 150 MiB, mỗi ngày thức 6 tiếng thì tính khoảng 38 MiB. Disk và bucket vẫn tính như lúc thức. Chu kỳ bắt đầu trước 01/01/2027 còn tính theo p95 mỗi ngày. Xem [Hoá đơn được tính thế nào](/huong-dan/goi-gioi-han-va-hoa-don/#hoá-đơn-được-tính-thế-nào).

## Tắt tự ngủ

Tắt công tắc, hoặc chạy `embra env auto-sleep <project>/<env> off`. Environment đang ngủ thì dậy ở request kế tiếp và không ngủ lại nữa.
