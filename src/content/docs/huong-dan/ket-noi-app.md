---
title: Kết nối Claude.ai, Claude Code, Cursor… qua MCP remote
description: Dán URL https://mcp.embra.cloud/mcp vào client MCP rồi bấm Cho phép trên console. App đọc, build, tạo plan, không approve hay xoá được. Cách chọn quyền và thu hồi.
sidebar:
  order: 10
---

Dùng khi client MCP chạy ngoài máy bạn (Claude.ai) hoặc bạn không muốn cài CLI. Mọi thành viên workspace kết nối được cho mình; Viewer chỉ cấp được quyền **Đọc**. Client chạy trên máy bạn và muốn dùng CLI: [MCP cho AI agent](/huong-dan/mcp/).

URL của server: `https://mcp.embra.cloud/mcp` (streamable HTTP). Đăng nhập OAuth diễn ra trên `console.embra.cloud`.

## Giới hạn

| Embra đảm bảo | Embra không đảm bảo |
|---|---|
| App chỉ gọi được đọc, build từ repo đã nối, tạo plan, rehearsal và fork. Approve, export, restore, xoá, tạo token, domain, billing, thành viên không có quyền nào mở được. Server từ chối, không phụ thuộc prompt. | Agent không bị prompt injection. Log app là text bất kỳ ai cũng ghi vào được. |
| Plan production tạo qua app dừng ở chờ duyệt, trừ khi owner [bật cho agent tự deploy](/workspace/phan-quyen/#cho-agent-tự-deploy-code) và bạn cấp quyền **Tự deploy lên production**. | Client hỏi bạn trước mỗi tool. Tuỳ cấu hình client. |
| Thu hồi trên console có hiệu lực ở request kế tiếp của app. | |

## Kết nối

Mỗi client làm cùng một chuỗi: thêm URL, client mở trang đăng nhập của Embra, bạn chọn quyền rồi bấm **Cho phép**.

| Client | Cách thêm | Đã kiểm |
|---|---|---|
| Claude Code | `claude mcp add --transport http embra https://mcp.embra.cloud/mcp`, rồi `/mcp` → chọn `embra` → **Authenticate** | Có (10/12/2026): kết nối, liệt kê project, deploy production bị từ chối và chờ duyệt trên web, thu hồi |
| Claude.ai | Settings → Connectors → thêm custom connector với URL trên | Có (12/12/2026), quyền **Đọc**: liệt kê project, đọc env, deploy bị từ chối, thu hồi |
| VS Code, Cursor, ChatGPT, Codex | Thêm server MCP kiểu HTTP với URL trên; cách nhập tuỳ client | Chưa kiểm |

Claude.ai gói Team và Enterprise: chưa kết nối sẵn cho cả tổ chức được. Từng người thêm connector và bấm **Cho phép** riêng.

Các bước trên console:

1. Client mở trang **Kết nối ứng dụng** ("`<tên app>` muốn kết nối với Embra"). Chưa đăng nhập thì đăng nhập trước.
2. Xem nhãn **Đã xác minh** hoặc **Chưa xác minh**. Tên do app tự khai, nên chỉ cho phép khi chính bạn vừa bắt đầu kết nối.
3. Chọn **Workspace**. Chọn **Project** nếu muốn giới hạn một project; mặc định là **Tất cả project**.
4. Tích các **Quyền** cần. Chỉ **Đọc** được tích sẵn.
5. Bấm **Cho phép** (hoặc **Từ chối**). Console đưa bạn về app.
6. Kiểm: bảo agent "liệt kê project trong Embra". Có danh sách project là xong.

## Quyền trên trang đồng ý

| Quyền | Scope | App làm được | Tool |
|---|---|---|---|
| **Đọc** (luôn bật) | `embra:read` | Xem workspace, project, environment, operation, log, metrics, build log, ước tính, đọc docs | `embra_workspace`, `embra_projects`, `embra_environments`, `embra_environment`, `embra_operation`, `embra_wait`, `embra_get_url`, `embra_search_logs`, `embra_get_metrics`, `embra_get_build_log`, `embra_estimate`, `embra_docs_*`, `embra_explain_reason` |
| **Build** | `embra:build` | Build từ repo GitHub đã nối | `embra_build` |
| **Deploy** | `embra:deploy` | Tạo plan và chạy thử migration. Plan production vẫn chờ bạn duyệt | `embra_plan`, `embra_rehearse` |
| **Tự deploy lên production** | `embra:deploy:auto` | Gồm **Deploy**. Một mình nó không mở tool nào: plan của app chỉ bỏ qua bước duyệt khi owner đã bật công tắc ở environment, và vẫn phải đủ [điều kiện](/workspace/phan-quyen/#cho-agent-tự-deploy-code). Mặc định không tích | (như **Deploy**) |
| **Fork** | `embra:fork` | Xin fork production (Owner hoặc Admin duyệt), xem fork, đọc khoá truy cập fork | `embra_fork`, `embra_fork_status`, `embra_fork_access` |

- Role của bạn không cấp được quyền nào thì ô đó bị khoá, kèm "Role của bạn trong workspace này không cấp được quyền này."
- Chọn **Project** thì server chặn mọi request ngoài project đó, kể cả khi app đòi.
- Remote không có `embra_deploy_directory` (upload thư mục), vì server không đọc được thư mục trên máy bạn. Cần upload thư mục thì dùng [`embra mcp`](/huong-dan/mcp/).
- Muốn thêm quyền cho app đã kết nối, kết nối lại và tích thêm.

## Xem và thu hồi app

1. Mở **Cài đặt › Ứng dụng đã kết nối**. Mỗi dòng có app, quyền, project, lần dùng cuối.
2. Bấm **Thu hồi** cạnh app, rồi **Thu hồi ứng dụng** để xác nhận. Console báo **Đã thu hồi ứng dụng**.
3. Kiểm: bảo agent gọi lại một tool. Request đó bị từ chối. **Hoạt động** có dòng ghi việc thu hồi.

- Cần phiên web đăng nhập trong 12 giờ gần nhất. Quá 12 giờ, console bắt đăng nhập lại rồi mới thu hồi ([`REAUTH_REQUIRED`](/loi/#reauth_required)).
- Owner và Admin thấy và thu hồi mọi app của workspace. Vai trò khác chỉ thấy app của mình.

<details>
<summary>Token, hạn và người cấp bị đổi role</summary>

- Access token sống 1 giờ, refresh token 30 ngày và xoay vòng mỗi lần dùng. Client tự làm mới; bạn không thấy bước này. Kết nối không có hạn riêng: nó sống tới khi bạn thu hồi.
- Quyền thật của app không vượt quá role hiện tại của người cấp. Người cấp bị hạ xuống Viewer thì app có bất kỳ quyền ghi nào (**Build**, **Deploy**, **Fork**) ngừng hoạt động hẳn; chỉ app chỉ có quyền **Đọc** còn đọc được. Bị gỡ khỏi workspace thì app mất quyền ở request kế tiếp.
- Việc app làm (build, plan) hiện trong **Hoạt động** kèm "qua `<tên app>`".

</details>

## Việc app không bao giờ làm được

Các việc này chỉ làm trên web console, dù app có quyền nào:

- Approve plan production, kể cả plan do chính app tạo.
- Export, xoá environment hoặc workspace, restore và chuyển database.
- Tạo token, đổi secret, domain, thành viên, gói và thanh toán.
- Bật công tắc **Cho agent tự deploy code**.

App gọi vào các việc này nhận `FORBIDDEN_SCOPE`: "Ứng dụng đã kết nối không được dùng thao tác này. Làm trên web console hoặc CLI."

## Lỗi thường gặp

| Thấy | Làm |
|---|---|
| Trang đồng ý báo "Yêu cầu hết hạn hoặc đã dùng" | Yêu cầu kết nối sống 10 phút và dùng một lần. Bắt đầu kết nối lại từ client |
| "Ứng dụng chưa được cấp quyền `embra:build`…" ([`FORBIDDEN_SCOPE`](/loi/#forbidden_scope)) | App thiếu quyền cho tool vừa gọi. Thu hồi, kết nối lại và tích quyền đó |
| App báo 401 | Kết nối đã bị thu hồi, người cấp đã rời workspace, hoặc người cấp bị hạ xuống Viewer trong khi app có quyền ghi. Kết nối lại (người cấp là Viewer chỉ cấp được **Đọc**) |
| Plan production của app dừng ở chờ duyệt | Đúng thiết kế. Owner hoặc Admin duyệt trên web: [Staging, production và duyệt](/huong-dan/staging-production-va-duyet/) |

## Xem thêm

- [Thành viên và phân quyền](/workspace/phan-quyen/): kênh nào làm được gì, công tắc tự deploy.
- [MCP cho AI agent](/huong-dan/mcp/): `embra mcp` chạy trên máy bạn.
- [Dùng Embra với AI agent](/huong-dan/ai-agent/)
- [Mã lỗi và cách sửa](/loi/)
