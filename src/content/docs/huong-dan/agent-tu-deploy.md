---
title: Cho agent tự deploy code
description: Owner bật công tắc Cho agent tự deploy code để plan production qua token hoặc app OAuth tự chạy khi chỉ đổi code từ nhánh git đang theo dõi. Điều kiện, lý do chờ, email, ví dụ.
sidebar:
  order: 11
---

Plan production qua token mặc định chờ bạn approve. Owner có thể bật cho từng environment production để agent tự deploy bản code đủ điều kiện, không chờ.

Công tắc nằm ở **Cài đặt › Duyệt deploy**, thẻ **Agent**, ô **Cho agent tự deploy code**. Chỉ owner bật được, chỉ trên web, chỉ ở environment production. Mặc định tắt trên mọi environment.

Cạnh đó có công tắc cũ **Tự deploy khi chỉ đổi code**. Hai công tắc độc lập, bật cái này không bật cái kia:

| Công tắc | Áp cho plan từ |
|---|---|
| **Tự deploy khi chỉ đổi code** | Phiên web và git push lên nhánh đang theo dõi. Plan qua token luôn chờ |
| **Cho agent tự deploy code** | Token CLI, token máy và app OAuth (có quyền **Tự deploy lên production**) |

## Điều kiện

Plan qua token chỉ tự chạy khi **tất cả** đúng. Sai một điều là plan chờ approve như bình thường:

| # | Điều kiện |
|---|---|
| 1 | Environment là production và công tắc **Cho agent tự deploy code** đang bật |
| 2 | Environment đã có một bản đang chạy. Deploy đầu tiên luôn chờ |
| 3 | Không có migration mới, tức không đổi schema. Plan có migration đi rehearsal rồi chờ |
| 4 | Chỉ image đổi. Port, health check, size, env var, secret, process mà đổi thì chờ |
| 5 | Plan đến từ một build git của commit đầu nhánh environment đang theo dõi, do Embra build. Upload thư mục (`embra up`) không tính; commit chọn tay cũng không |
| 6 | Token chưa hết hạn, chưa thu hồi, và người tạo token vẫn còn trong workspace với role được deploy (Owner, Admin, Developer) |
| 7 | Chưa đủ 6 lần tự deploy qua token ở environment này trong 60 phút gần nhất |
| 8 | App OAuth: người cấp đã tích **Tự deploy lên production** (`embra:deploy:auto`) lúc kết nối. App kết nối trước khi có quyền này thì không có |

## Khi điều kiện không đủ

Plan không bị từ chối. Nó chờ approve, và trang plan ghi lý do:

| Lý do hiện trên console | Mã | Nghĩa | Làm gì |
|---|---|---|---|
| AI agent đề xuất | `proposed_by_agent` | Plan đến từ token `agent` (`embra login --agent`, `embra mcp`) hoặc app kết nối có quyền ghi | Approve trên web |
| Đề xuất qua token | `proposed_by_token` | Plan đến từ token `embra login` của Owner, Admin hoặc Developer | Approve trên web |
| Token máy | `machine_token` | Plan đến từ token máy mang quyền người (không phải `agent`) | Approve trên web |
| Chưa bật tự deploy | `token_auto_deploy_off` | Owner chưa bật công tắc | Approve, hoặc owner bật công tắc |
| Không build từ git | `token_not_git_build` | Không phải build của commit đầu nhánh đang theo dõi (upload thư mục, commit chọn tay, env đổi nhánh giữa chừng) | Push lên nhánh theo dõi rồi build lại, hoặc approve |
| Quá 6 lần/giờ | `token_auto_deploy_rate` | Đã có 6 lần tự deploy ở environment này trong 60 phút | Chờ lần cũ nhất ra khỏi cửa sổ 60 phút, hoặc approve |
| App thiếu quyền auto | `oauth_scope_missing_auto` | App chưa được cấp **Tự deploy lên production** | Kết nối lại app và tích quyền đó, hoặc approve |
| Deploy đầu tiên | `first_deploy` | Environment chưa có bản nào chạy | Approve trên web |
| Manifest đổi | `manifest_changed` | Có thay đổi ngoài image | Xem phần thay đổi rồi approve |

## Khi plan tự chạy

- Mọi owner nhận một **email** ngay: project, environment, commit (7 ký tự), link GitHub so sánh với bản đang chạy trước đó, token hoặc app đề xuất, giờ, nút **Mở environment**. Đây là email bảo mật, không tắt được.
- Operation ghi "Tự deploy qua token hoặc ứng dụng đã kết nối", và danh sách deploy hiện **Tự deploy · qua `<tên>`**. Mỗi lần đổi công tắc, **Hoạt động** ghi một dòng.
- Bản chạy sai thì rollback một lần bấm trên console: [Rollback](/huong-dan/rollback-va-khoi-phuc/).
- Agent không tự approve plan của mình, không tạo token, không bật công tắc được. Token `agent` và app kết nối nhận `FORBIDDEN_SCOPE` (role không đủ, không có link); chỉ token `embra login` của Owner hoặc Admin nhận `HUMAN_REQUIRED` kèm link console.

:::caution[Tự deploy không kiểm code làm gì]
Code mới vẫn xoá hoặc làm lộ dữ liệu được, vì app có quyền đọc và ghi database của chính nó (role runtime có SELECT, INSERT, UPDATE, DELETE). Migration luôn chờ bạn, nhưng một câu `DELETE` trong code app thì không. Lưới đỡ là email, rollback code và [restore database](/huong-dan/rollback-va-khoi-phuc/) về một thời điểm trước, không phải bước duyệt.
:::

## Ví dụ

Ví dụ minh hoạ, không phải ca có thật. Project `shop`, environment `shop/production` đã có bản đang chạy, nhánh theo dõi `main`.

| Ngày | Chuyện gì | Kết quả |
|---|---|---|
| 14/12/2026 09:10 | Công tắc tắt. Agent (token `agent`) chạy `embra build` cho commit mới nhất của `main`, chỉ sửa một file `.ts` | Plan chờ. Lý do: **Chưa bật tự deploy** và **AI agent đề xuất**. Owner approve trên web |
| 14/12/2026 14:00 | Owner bật **Cho agent tự deploy code**. 14:20 agent build commit mới nhất của `main`, vẫn chỉ sửa code | Plan chạy ngay. Owner nhận email "Agent vừa tự deploy `3f9a1c2` lên shop (production)" kèm link so sánh commit |
| 14/12/2026 14:50 | Agent thêm `migrations/0007_orders_index.sql` rồi build | Plan có migration: rehearsal trên bản copy data, rồi chờ approve như mọi migration |
| 14/12/2026 15:10 | Agent chạy `embra up --prod` trong thư mục local, code chưa commit | Plan chờ, lý do **Không build từ git**: code đến từ thư mục trên máy, không phải commit owner xem được trên GitHub |
| 14/12/2026 16:05 | Agent đã tự deploy 6 lần từ 15:20 đến 16:00, mỗi lần một commit nhỏ. Lần thứ 7 | Plan chờ, lý do **Quá 6 lần/giờ**. Khi lần tự deploy lúc 15:20 ra khỏi cửa sổ 60 phút (sau 16:20), lần sau lại tự chạy được |
| 14/12/2026 16:10 | Agent (token `agent`) chạy `embra approve` cho plan của chính nó, rồi `embra token create`, rồi gọi API bật công tắc | Cả ba bị từ chối `FORBIDDEN_SCOPE`, không có link (token `agent` không đủ quyền). Cùng lệnh đó bằng token `embra login` của Owner bị `HUMAN_REQUIRED` kèm link console. App OAuth nhận `FORBIDDEN_SCOPE` |

<details>
<summary>Trường hợp biên</summary>

- **Push GitHub không đi qua token.** Agent push lên `main` thì plan theo công tắc **Tự deploy khi chỉ đổi code**, không theo **Cho agent tự deploy code**. Công tắc cũ tắt thì plan chờ; bật thì plan chạy nếu chỉ đổi code.
- **Token máy mang quyền người.** Công tắc **Cho agent tự deploy code** bật thì token máy (không phải `ci`, token `ci` không build hay tạo plan được) cũng đủ điều kiện: một token máy build được đầu nhánh theo dõi sẽ lên production dù **Tự deploy khi chỉ đổi code** tắt.
- **Commit chọn tay.** Build với một commit do người gọi chỉ định không được tính là build nhánh theo dõi, vì commit đó có thể nằm ngoài nhánh (fork chẳng hạn). Plan chờ.
- **Token thu hồi hoặc hết hạn lúc đang build.** Build chạy lâu hơn request tạo nó, nên Embra kiểm lại token và quyền của người tạo khi tạo plan. Token đã thu hồi, hết hạn, hoặc người tạo đã bị hạ dưới Developer hay bị gỡ thì plan chờ.
- **Đổi nhánh theo dõi giữa chừng.** Environment bị nối sang nhánh hoặc repo khác trong lúc build chạy thì plan chờ.
- **Đếm 6 lần.** Tính theo environment, cửa sổ trượt 60 phút, gộp mọi token và app của environment đó.
- **Tắt công tắc.** Mọi plan sau đó qua token lại chờ. Plan đã chạy không bị thu lại.

</details>
