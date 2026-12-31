---
title: Có gì mới
description: "Thay đổi của Embra theo ngày, từ 31/10/2026: backup, restore, gói, CLI, MCP."
sidebar:
  order: 99
---

Chỉ liệt kê thay đổi đã chạy trên production, mới nhất trước.

## 31/12/2026

Environment tự ngủ được khi không có request, và tự dậy khi có request: staging, preview sau 5 phút, production sau 15 phút. Công tắc nằm ở **Cài đặt › Automation**, mặc định tắt. App có worker hoặc cron không tự ngủ. [Tự ngủ khi không có request](/huong-dan/tu-ngu/)

RAM tính theo mức trung bình cả ngày thay cho p95 mỗi ngày, đơn giá giữ 260.000đ mỗi GiB. Áp dụng cho chu kỳ bắt đầu từ 01/01/2027. [Hoá đơn được tính thế nào](/huong-dan/goi-gioi-han-va-hoa-don/#hoá-đơn-được-tính-thế-nào)

## 13/12/2026

Tạo token trên web: **Cài đặt › Token & thiết bị**, nút **Tạo token**, chọn vai trò (**CI**, **AI agent**, **Developer**, **Viewer**) và hạn 7, 30 hoặc 90 ngày. Token chỉ hiện một lần; cần đăng nhập web trong 12 giờ gần nhất. [Tạo token trên web](/workspace/phan-quyen/#tạo-token-trên-web)

## 12/12/2026

Owner bật được cho agent tự deploy code lên production. Công tắc **Cho agent tự deploy code** nằm ở **Cài đặt › Duyệt deploy**, mặc định tắt. Plan qua token chỉ tự chạy khi build từ nhánh git đang theo dõi, chỉ đổi code, không có migration và chưa quá 6 lần/giờ; mỗi lần owner nhận email. [Cho agent tự deploy code](/huong-dan/agent-tu-deploy/)

## 11/12/2026

Tài khoản tính theo usage có **trần chi tiêu**. Mặc định là 1,5 lần dự báo tháng, tối thiểu 200.000đ, làm tròn lên 10.000đ. Hoá đơn của chu kỳ không vượt trần: phần vượt bị bỏ, theo thứ tự egress, bucket, DB disk, RAM; phí tài khoản và phí database không bị cắt. Thao tác tạo thêm database mà dự báo vượt trần bị từ chối với [`SPEND_CAP_EXCEEDED`](/loi/#spend_cap_exceeded). Hạ trần có hiệu lực ngay; nâng hoặc bỏ trần có hiệu lực từ 00:00 hôm sau và console chưa có chỗ làm việc này. Egress chưa bị bóp khi chạm trần.

## 10/12/2026

MCP remote: Claude.ai, Claude Code và các client MCP khác kết nối bằng URL `https://mcp.embra.cloud/mcp`, không cần cài CLI. Bạn chọn quyền trên console, xem và thu hồi ở **Cài đặt › Ứng dụng đã kết nối**. App không approve hay xoá được. Đã kiểm với Claude Code và Claude.ai; client khác chưa kiểm. [Kết nối app qua MCP remote](/huong-dan/ket-noi-app/)

## 09/12/2026

Token `embra login` không còn approve, export, tạo token, xoá workspace hay bật tự deploy; trên production cũng không xoá environment, rollback, import database, sửa secret, domain, pause, đổi nguồn GitHub hay lấy `db url`. Những việc này chỉ làm trên web console; CLI in link. `embra logout` thu hồi token ở máy chủ. Undo từng dòng tắt. [Thành viên và phân quyền](/workspace/phan-quyen/#việc-cần-người-thật)

## 08/12/2026

Giá theo usage cho tài khoản mới: phí tài khoản, phí mỗi database production, RAM dùng thật, disk, bucket và egress. Dùng thử 14 ngày; hết dùng thử thì tính theo usage nếu bạn đã nạp tiền. Chưa từng nạp tiền thì workspace bị tạm dừng, data giữ 30 ngày rồi xoá. Nạp tiền bằng VietQR, console hiện **Dự kiến tháng này**. Owner đặt trần RAM và disk ở **Tài nguyên**. Gói pool không bán cho tài khoản mới; khách đang dùng giữ giá tới hết kỳ đã trả. [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/)

## 27/11/2026

Database không có ghi mới kể từ backup gần nhất: **Mốc mới nhất** trong hộp restore là thời điểm hiện tại, không còn đứng ở lần backup cuối. [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/#khoảng-restore-được)

## 17/11/2026

Gói theo pool (Khởi đầu, Tăng trưởng) mở bán. Phí nền trên hoá đơn hiện tên **Bảo hiểm dữ liệu**. Khách mới chỉ thấy gói pool; workspace đang dùng gói cũ giữ nguyên. [Bảng giá](https://embra.cloud/bang-gia/)

## 17/11/2026

Workspace gói pool tăng được dung lượng Postgres đang chạy, không cần dựng lại database. [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/)

## 16/11/2026

`embra db insurance` và console hiện trạng thái khoá backup offsite, đọc trực tiếp từ S3. [Khoá backup offsite](/huong-dan/backup-va-kiem-khoi-phuc/#khoá-backup-offsite)

## 15/11/2026

Gói trả phí: backup offsite ở Cloudfly bị khoá S3 Object Lock (COMPLIANCE), 3 tới 4 ngày, gia hạn liên tục. Không ai xoá được trong thời gian khoá, kể cả Embra. [Khoá backup offsite](/huong-dan/backup-va-kiem-khoi-phuc/#khoá-backup-offsite)

## 14/11/2026

Mục **Kiểm restore** trong console: lần restore thử gần nhất, RTO, kết quả từng lần kiểm backup, nút **Kiểm ngay**. [Backup và kiểm restore](/huong-dan/backup-va-kiem-khoi-phuc/)

## 13/11/2026

Gói trả phí: mỗi ngày Embra restore thử database trên snapshot cách ly và đo RTO; mỗi giờ kiểm WAL trong backup còn liền mạch. [Backup của database](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database)

## 05/11/2026

`embra mcp` có token chỉ đọc (`viewer`), tuỳ chọn `--toolsets` để bớt tool, và ghim project. CLI 0.1.2 thêm tool tra mã lỗi và docs. [MCP cho AI agent](/huong-dan/mcp/#chỉ-đọc-và-giới-hạn-tool)

## 05/11/2026

Backup offsite của database được đẩy ra object storage của Cloudfly tại Hà Nội, sync khoảng mỗi phút. [Backup của database](/huong-dan/backup-va-kiem-khoi-phuc/#backup-của-database)

## 04/11/2026

CLI có `install.sh` để cài, kèm kiểm chữ ký minisign (`--require-signature`). [Cài đặt CLI](/cli/cai-dat/)

## 03/11/2026

Docs có `/llms.txt` và bản Markdown của từng trang (`/<slug>.md`) cho AI agent. [Cho AI agent](/huong-dan/ai-agent/)

## 31/10/2026

Nâng gói: trả tiền rồi mới áp. Hạ gói: áp từ đầu kỳ kế tiếp. [Gói, giới hạn và hoá đơn](/huong-dan/goi-gioi-han-va-hoa-don/)

## 31/10/2026

Agency tạo workspace cho khách trong một tài khoản agency và trả trước 3, 6 hoặc 12 tháng. [Mời thành viên và làm việc với agency](/workspace/thanh-vien-va-agency/)
