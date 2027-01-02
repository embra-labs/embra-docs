---
title: Deploy từ GitHub
description: Connect GitHub, tạo app, auto build khi push, approve production, xem log.
sidebar:
  order: 3
---

## Tạo app lần đầu

1. Bấm **"Deploy từ GitHub"**. Đã có project thì bấm **"＋ Tạo mới"** → **"Project từ GitHub"**.
2. Bấm **"Kết nối GitHub ↗"**, cài Embra GitHub App cho account hoặc organization chứa repo. Bạn chọn repo nào thì Embra chỉ thấy repo đó.
3. Chọn repo.
4. Đặt **Tên**: chữ thường, số, dấu `-`, bắt đầu bằng chữ cái. Monorepo hoặc không dùng branch mặc định thì mở **"Nâng cao"** để chọn **Branch** và **Thư mục gốc**.
5. Bấm **"Deploy"**. Embra tạo environment `production`, connect repo và branch bạn chọn, rồi bắt đầu build. Bạn theo dõi build ở trang Tổng quan.

![Hộp thoại Deploy từ GitHub với repo đã chọn, ô Tên và mục Nâng cao](../../../assets/screens/deploy-github-config.png)

Không thấy repo? Bấm **"Không thấy repo? Cập nhật quyền GitHub ↗"** rồi **"Tải lại"**. Chỉ người login bằng GitHub mới connect được repo, và chỉ repo mà account GitHub đó đọc được.

## Duyệt production

Build xong, Embra chưa chạy bản mới ngay mà tạo một **plan**, tóm tắt những gì sắp đổi: image mới, secret thêm/bớt/đổi, migration đang chờ. Bạn xem plan rồi mới duyệt.

![Thanh plan "2 thay đổi chờ áp dụng" với nút Xem và duyệt](../../../assets/screens/deploy-github-plan.png)

1. Thanh plan hiện "… thay đổi chờ áp dụng" → bấm **"Xem và duyệt"**.
2. Xem thay đổi code, config, data.
3. Gõ tên environment → **"Duyệt và deploy"**. Migration có thể làm mất data thì gõ thêm `CONFIRM_MIGRATION`.

| Quy tắc | Chi tiết |
|---|---|
| Ai approve được | Chỉ Owner, Admin. Production mặc định chờ approve, kể cả không có migration. Developer và AI agent không approve được |
| Cần người thật | Session web login trong vòng 12 giờ; CLI và token không approve được. Xem [Việc cần người thật](/workspace/phan-quyen/#việc-cần-người-thật) |
| Hết hạn | Plan chờ quá 24 giờ thì hết hạn |
| Có build mới | Plan cũ bị huỷ, nên không bao giờ approve nhầm bản cũ |

Approve xong, app chạy ở:

```
https://<tên-app>-production-<mã workspace>.onembra.com
```

## Auto build khi push

- Bạn push lên branch đã connect thì Embra build commit đó. Push lên branch khác hoặc tạo tag thì không build.
- Push thêm khi build trước còn đang chạy thì build mới huỷ build cũ của cùng environment.
- Muốn build lại commit mới nhất mà không cần push, bấm **"Deploy"** ở trang Tổng quan. Khi đang có plan chờ duyệt, nút này đổi thành **"Build lại"**.
- Production chờ approve sau mỗi build, trừ khi owner bật **Tự deploy khi chỉ đổi code** (setting của environment, áp cho push và phiên web). Công tắc **Cho agent tự deploy code** chỉ áp cho plan qua token, không áp cho push: [Cho agent tự deploy code](/huong-dan/agent-tu-deploy/). Staging và preview tự deploy, trừ khi migration đổi data.
- Muốn gọi build từ GitHub Actions bằng token: [Ví dụ CI](/cli/exit-code-va-json/#ví-dụ-ci).

## Preview theo pull request

Gói có preview (xem [bảng giá](https://embra.cloud/bang-gia/)): mỗi PR vào branch production có environment `pr<số>` riêng.

| Mục | Preview |
|---|---|
| URL | `pr<số>-<địa chỉ production>` |
| Database | Mới, rỗng, không copy data production. Nạp data mẫu bằng `[preview] seed` |
| Secret, bucket, domain | Không mang từ production sang |
| Tự xoá | Khi đóng PR, hoặc sau 72 giờ không có push mới |
| PR từ fork | Bỏ qua |

## Xem log

- **Build log:** bấm **"Xem build logs"** ở trang Tổng quan. Tra mã lỗi ở [Mã lỗi và cách sửa](/loi/).
- **App log:** mục **"Logs"**. Container chạy giờ UTC; muốn giờ Việt Nam thì đặt secret `TZ` = `Asia/Ho_Chi_Minh`.
- Log và metrics giữ bao lâu tuỳ gói (miễn phí và dùng thử: 1 ngày).

## Rollback

Bấm **Rollback** ở dải **Lịch sử & restore** trên trang environment. Web luôn lùi đúng một bản.

- Không cần approve, vì rollback chỉ chạy lại code đã được approve trước đó.
- Nếu sau bản đó đã có migration chạy tiếp thì Embra từ chối rollback.

Chi tiết: [Rollback và restore backup](/huong-dan/rollback-va-khoi-phuc/). Cần hỗ trợ gấp: hello@embra.cloud.
