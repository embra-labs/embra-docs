---
title: Domain riêng
description: Gắn domain của bạn vào app, DNS record cần thêm, HTTPS, lưu ý khi dùng Cloudflare.
sidebar:
  order: 7
---

Mỗi workspace có tối đa **5** domain riêng (gói miễn phí và dùng thử: không có). Environment staging hay preview có domain riêng đã xác minh thì tính phí database như production: [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/#hoá-đơn-được-tính-thế-nào).

Con số 5 tính chung cho mọi environment của workspace. **Mỗi tên tính là một domain**, ví dụ `shop.vn` và `www.shop.vn` là hai domain.

## Các bước

1. Mở **Cài đặt → Domain**, nhập domain (ví dụ `www.shop.vn` hoặc `shop.vn`) → **"Thêm domain"**.
2. Thêm các record Embra hiện ở DNS provider:

   | Loại | Tên | Giá trị |
   |---|---|---|
   | TXT | `_embra-challenge.www.shop.vn` | `embra-verify=…` (Embra hiện giá trị) |
   | CNAME | `www` | địa chỉ app, dạng `<app>-production-<mã>.onembra.com` |

   **Root domain** (`shop.vn`, không có `www`): dùng record **A** tới IP Embra hiện trên màn hình thay cho CNAME.

   ![Domain www.shop.vn chờ cấu hình DNS, với bản ghi TXT và CNAME cần thêm](../../../assets/screens/domain-rieng-records.png)
3. Đợi DNS cập nhật, thường 5–30 phút, rồi bấm **"Kiểm tra"**. Chưa đạt thì chờ thêm rồi kiểm tra lại.
4. Verify xong, bạn không cần làm gì thêm: HTTPS được cấp tự động ở request đầu tiên tới domain, thường dưới 1 phút.

:::caution[Dùng Cloudflare?]
Để icon đám mây màu **xám (DNS only)** cho các record trên. Nếu bật proxy (đám mây cam), Embra không verify được domain và không cấp được HTTPS.
:::

## Giữ bản ghi TXT

**Đừng xoá TXT record sau khi verify.** Embra kiểm lại record này mỗi 24 giờ. Nếu 3 lần liên tiếp không thấy record, Embra ngừng phục vụ domain đó. Lỗi mạng tạm thời không bị tính là mất record.

## Lưu ý

- Muốn dùng cả `shop.vn` và `www.shop.vn` thì thêm cả hai. Embra chưa tự redirect giữa hai tên, nên bạn đặt redirect ở nhà cung cấp domain.
- Chưa hỗ trợ wildcard domain (`*.shop.vn`) hay upload certificate của bạn.
- Một domain chỉ gắn được vào một app trên Embra.
- Domain chưa verify được giữ 7 ngày rồi tự bỏ.
- Mỗi domain kiểm tra tối đa 1 lần mỗi 30 giây.
