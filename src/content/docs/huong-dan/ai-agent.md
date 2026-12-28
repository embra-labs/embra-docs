---
title: Dùng Embra với AI agent
description: Cho Claude Code, Cursor, Copilot hoặc ChatGPT đọc docs Embra và chuẩn bị repo để deploy, kèm mẫu AGENTS.md.
sidebar:
  order: 8
---

AI agent (Claude Code, Cursor, GitHub Copilot, ChatGPT…) làm tốt nhất phần **chuẩn bị repo**: port, health check, `embra.toml`, migration, Dockerfile. Bạn push lên GitHub, Embra build và deploy như bình thường. Những việc cần quyền, như đặt secret production và approve production, bạn làm trên web: token `agent`, token `embra login` và app kết nối đều không làm được. Agent chạy được lệnh `embra` trên máy bạn đã `embra login` vẫn dùng token của bạn cho phần còn lại: xem [Agent chạy CLI trong terminal của bạn](#agent-chạy-cli-trong-terminal-của-bạn). Muốn nối Claude.ai hoặc client không chạy trên máy bạn: [Kết nối app qua MCP remote](/huong-dan/ket-noi-app/).

## Cho agent đọc docs

Đưa agent `https://docs.embra.cloud/llms.txt` trước. File này là mục lục kèm mô tả từng trang và quy tắc cho agent, nên agent tự chọn trang cần đọc thay vì đọc hết.

| URL | Nội dung |
|---|---|
| `/llms.txt` | Mục lục, mỗi trang một dòng, trỏ tới bản `.md` |
| `/<trang>.md` | Bản Markdown của một trang, ví dụ `/huong-dan/deploy-tu-github.md` |
| `/llms/deploy.txt`, `migration`, `recovery`, `errors`, `account` | Gộp theo chủ đề, nhẹ hơn bản đầy đủ |
| `/llms-full.txt` | Toàn bộ docs trong một file |
| `/llms-small.txt` | Toàn bộ, bỏ edge case, note và trang mã lỗi |
| `/reasons.json` | Mọi `reason_code`: HTTP, retry được không, `next_action`, exit code, link docs |

Bản tiếng Anh: thêm `/en` phía trước (`/en/llms.txt`, `/en/llms-full.txt`, `/en/<trang>.md`). Agent đọc tiếng Việt tốt, dùng bản nào cũng được. Agent không tự fetch được URL thì mở file trên browser rồi dán phần cần vào chat.

## Thêm AGENTS.md vào repo

Tạo `AGENTS.md` ở root repo: Claude Code, Cursor, Copilot và Codex đều đọc file này. Copy mẫu dưới đây, sửa hai dòng có `<…>`.

```markdown
# AGENTS.md

App này deploy lên Embra. Docs: https://docs.embra.cloud/llms.txt

## Yêu cầu của Embra
- Cấu hình deploy nằm trong `embra.toml` ở gốc repo. Trường lạ hoặc sai kiểu bị báo lỗi.
- App lắng nghe ở `0.0.0.0`, cổng lấy từ biến `PORT` (mặc định 3000). Không dùng `127.0.0.1`.
- `GET` tới `health_path` (mặc định `/`) phải trả 2xx. Chuyển hướng 3xx không đạt.
- Hệ thống file chỉ đọc. Chỉ ghi vào `/tmp`. File người dùng tải lên lưu vào bucket S3 (biến `S3_*`).
- Postgres: đặt `database = true` trong `[deploy]`, đọc chuỗi kết nối từ `DATABASE_URL`. Không tự đặt `DATABASE_URL`.
- Migration: file SQL `NNNN_ten.sql` trong thư mục `migrations/`. Không sửa file đã chạy, thêm file mới số lớn hơn.
- App không tự chạy migration khi khởi động (tài khoản database của app không đổi được schema).
- Build không nhận secret. `[build] env` không được chứa giá trị bí mật.

## Việc agent không làm
- Không ghi giá trị secret vào code, `embra.toml` hay commit. Khi cần secret mới, liệt kê tên biến trong mô tả PR để người có quyền đặt trên web (Cài đặt → Secrets).
- Không duyệt, xoá hay export trên Embra. Production chờ Owner hoặc Admin duyệt, trừ khi owner đã bật cho agent tự deploy.
- Không chạy `embra approve`, `embra export`, `embra token create`, `embra login` (trừ khi người dùng bảo), không xin mã đăng nhập CLI. Gặp `HUMAN_REQUIRED` hoặc `REAUTH_REQUIRED`: dừng, báo người dùng tự làm trên web.

## Lệnh của dự án
- Cài đặt và build: <lệnh build, ví dụ npm ci && npm run build>
- Chạy local: <lệnh start, ví dụ PORT=3000 npm start>
```

Dùng Claude Code thì tạo thêm `CLAUDE.md` ở root repo, chỉ một dòng:

```markdown
@AGENTS.md
```

## Prompt mẫu để giao việc

Dán vào agent sau khi đã có `AGENTS.md`:

```text
Đọc https://docs.embra.cloud/llms.txt (rồi các trang cần thiết) và AGENTS.md. Kiểm tra repo này đã đủ điều kiện chạy trên Embra chưa:
cổng và 0.0.0.0, health check trả 2xx, không ghi file ngoài /tmp, không tự chạy migration khi khởi động,
embra.toml hợp lệ. Sửa những gì thiếu. Liệt kê các secret app cần (chỉ tên, không ghi giá trị).
Không đổi hành vi của app ngoài các điểm trên.
```

Repo đã có migration Prisma hoặc ORM khác thì thêm: "Chuyển migration sang dạng `migrations/NNNN_ten.sql` theo trang Database và migration."

App đang dùng Supabase thì dùng [prompt ở trang chuyển app Supabase](/chuyen-nha/tu-supabase/#giao-cho-ai-agent), vì cách khai database và migration khác mẫu trên.

## Kiểm lại trước khi push

Agent có thể sai, nên kiểm nhanh bốn việc này trước khi push:

1. Đối chiếu `embra.toml` với [Chuẩn bị app](/huong-dan/chuan-bi-app/#embratoml).
2. Chạy app local với `PORT=3000`, mở `http://localhost:3000<health_path>`, phải thấy 2xx.
3. Soát diff xem có giá trị giống secret không (API key, password, connection string).
4. Xem file migration mới: đúng thứ tự số, không sửa file cũ.

Nếu deploy fail, dán nguyên văn mã lỗi và build log cho agent, kèm link [Mã lỗi và cách sửa](/loi/) để agent sửa theo hướng dẫn trong đó.

## Agent dùng CLI và MCP

`embra mcp` cho agent gọi Embra trực tiếp bằng token `agent`. Token này đọc, build, deploy staging, tạo plan production, nhưng **không bao giờ** approve, xoá, export hay đọc URL database. Xem [Phân quyền](/workspace/phan-quyen/).

Token `agent` không đọc secret qua API, nhưng agent deploy được lên `dev` hay staging thì code nó deploy chạy với secret và `DATABASE_URL` của environment đó. Code đó in ra log hay trả qua URL của app là agent đọc được. Nên coi như agent đọc được secret và data của mọi environment nó deploy được, và đừng để secret production ở `dev`/staging.

Token `agent`: bạn (người thật) chạy `embra login --agent` một lần và approve trên browser. Token lưu ở file riêng `config.agent.json`. Token của bạn vẫn ở `config.json` trên cùng máy, xem mục dưới. Chưa có CLI: [Cài đặt CLI](/cli/cai-dat/).

Cài và dùng MCP với Claude Code, Codex, Cursor: [MCP cho AI agent](/huong-dan/mcp/). Không muốn cài CLI, hoặc dùng Claude.ai: [Kết nối app qua MCP remote](/huong-dan/ket-noi-app/).

## Cho agent tự deploy code lên production

Mặc định plan production qua token chờ bạn approve. Owner bật **Cài đặt › Duyệt deploy › Cho agent tự deploy code** (chỉ owner, chỉ trên web) thì agent tự deploy được bản build từ nhánh git đang theo dõi, nếu bản đó chỉ đổi code, không có migration, không phải deploy đầu và chưa quá 6 lần trong 60 phút. Mỗi lần owner nhận email. Điều kiện đầy đủ, lý do chờ và ví dụ: [Cho agent tự deploy code](/huong-dan/agent-tu-deploy/).

Code mới vẫn xoá hoặc làm lộ dữ liệu được qua quyền database của chính app. Lưới đỡ là email, rollback và restore database, không phải bước duyệt.

## Agent chạy CLI trong terminal của bạn

Claude Code, Cursor, Codex chạy được lệnh trong terminal. Khi agent gõ `embra …` (không qua `embra mcp`), CLI dùng token trong `config.json`, tức token bạn nhận khi chạy `embra login`. Embra không biết lệnh do bạn hay agent gõ, nên từ 09/12/2026 token này bị chặn các việc không quay lại được, giống token máy. Những việc đó chỉ làm trên web console.

| Token `embra login` | Việc |
|---|---|
| Bị từ chối (`HUMAN_REQUIRED`) | Approve, export, tạo token, xoá workspace, bật tự deploy, mua staging. Trên **production**: xoá environment, rollback, import database, đặt hoặc xoá secret, domain, pause, đổi nguồn GitHub, lấy `db url` |
| Vẫn làm được | Build, deploy `dev` và staging, tạo plan production (chờ duyệt, trừ khi owner bật tự deploy; lý do **Đề xuất qua token**), đọc log và metrics, secret và việc khác trên staging, preview |

Khi bị từ chối, CLI in thêm dòng `làm trên web console: <URL>`. Agent gặp `HUMAN_REQUIRED` thì dừng và báo bạn.

Agent vẫn có phần quyền còn lại của bạn. Code nó deploy lên `dev` hay staging chạy với secret và database của environment đó, nên đọc được chúng. Và nếu bạn [bật cho agent tự deploy code](#cho-agent-tự-deploy-code-lên-production), plan qua token đủ điều kiện lên production không chờ bạn.

`embra logout` thu hồi token ở máy chủ rồi mới xoá khỏi máy. Thu hồi không được thì CLI vẫn xoá token trên máy và in cảnh báo kèm link console; vào **Cài đặt → "Token & thiết bị"**, bấm **"Thu hồi"**.

CLI có nhận ra nó đang chạy trong agent (biến `CLAUDECODE` hoặc `EMBRA_AGENT`), nhưng hiện chỉ dùng để in JSON, chưa chặn lệnh nào.

Muốn agent chỉ có quyền `agent`:

- Cho agent dùng `embra mcp`. `embra mcp` chỉ nhận token `agent` hoặc `viewer`, kể cả khi `config.json` có token của bạn.
- Trên máy agent chạy, đừng `embra login` bằng tài khoản của bạn, chỉ `embra login --agent`. Đã login rồi thì chạy `embra logout`.
- Không đặt `EMBRA_TOKEN` bằng token của bạn trong shell agent dùng.
