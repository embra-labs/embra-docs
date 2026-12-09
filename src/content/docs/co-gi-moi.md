---
title: Có gì mới
description: "Thay đổi của Embra theo ngày, từ 31/10/2026: backup, khôi phục, gói, CLI, MCP."
sidebar:
  order: 99
---

Chỉ liệt kê thay đổi đã chạy trên production, mới nhất trước.

## 08/12/2026

Giá theo usage cho tài khoản mới: phí tài khoản, phí mỗi database production, RAM dùng thật, disk, bucket và egress. Dùng thử 14 ngày; hết dùng thử workspace vẫn chạy và chuyển sang tính theo usage, không bị xoá. Nạp tiền bằng VietQR, console hiện **Dự kiến tháng này**. Owner đặt trần RAM và disk ở **Tài nguyên**. Gói pool không bán cho tài khoản mới; khách đang dùng giữ giá tới hết kỳ đã trả. [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/)

## 27/11/2026

Database không có ghi mới kể từ backup gần nhất: **Mốc mới nhất** trong hộp khôi phục là thời điểm hiện tại, không còn đứng ở lần backup cuối. [Backup và kiểm khôi phục](/huong-dan/backup-va-kiem-khoi-phuc/#khoảng-restore-được)

## 17/11/2026

Gói theo pool (Khởi đầu, Tăng trưởng) mở bán. Phí nền trên hoá đơn hiện tên **Bảo hiểm dữ liệu**. Khách mới chỉ thấy gói pool; workspace đang dùng gói cũ giữ nguyên. [Bảng giá](https://embra.cloud/bang-gia/)

## 17/11/2026

Workspace gói pool tăng được dung lượng Postgres đang chạy, không cần dựng lại database. [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/)

## 16/11/2026

`embra db insurance` và console hiện trạng thái khoá backup offsite, đọc trực tiếp từ S3. [Khoá backup offsite](/huong-dan/backup-va-kiem-khoi-phuc/#khoá-backup-offsite)

## 15/11/2026

Gói trả phí: bản backup copy ở Cloudfly bị khoá S3 Object Lock (COMPLIANCE), 3 tới 4 ngày, gia hạn liên tục. Không ai xoá được trong thời gian khoá, kể cả Embra. [Khoá backup offsite](/huong-dan/backup-va-kiem-khoi-phuc/#khoá-backup-offsite)

## 14/11/2026

Mục **Kiểm khôi phục** trong console: lần restore thử gần nhất, RTO, kết quả từng lần kiểm backup, nút **Kiểm ngay**. [Backup và kiểm khôi phục](/huong-dan/backup-va-kiem-khoi-phuc/)

## 13/11/2026

Gói trả phí: mỗi ngày Embra restore thử database trên bản sao cách ly và đo RTO; mỗi giờ kiểm WAL trong backup còn liền mạch. [Backup của database](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database)

## 05/11/2026

`embra mcp` có token chỉ đọc (`viewer`), tuỳ chọn `--toolsets` để bớt tool, và ghim project. CLI 0.1.2 thêm tool tra mã lỗi và docs. [MCP cho AI agent](/huong-dan/mcp/#chỉ-đọc-và-giới-hạn-tool)

## 05/11/2026

Bản copy backup database được đẩy ra object storage của Cloudfly tại Hà Nội, sync khoảng mỗi phút. [Backup của database](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database)

## 04/11/2026

CLI có `install.sh` để cài, kèm kiểm chữ ký minisign (`--require-signature`). [Cài đặt CLI](/cli/cai-dat/)

## 03/11/2026

Docs có `/llms.txt` và bản Markdown của từng trang (`/<slug>.md`) cho AI agent. [Cho AI agent](/huong-dan/ai-agent/)

## 31/10/2026

Nâng gói: trả tiền rồi mới áp. Hạ gói: áp từ đầu kỳ kế tiếp. [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/)

## 31/10/2026

Agency tạo workspace cho khách trong một tài khoản agency và trả trước 3, 6 hoặc 12 tháng. [Mời thành viên và làm việc với agency](/workspace/thanh-vien-va-agency/)
