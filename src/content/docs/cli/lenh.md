---
title: Danh sách lệnh
description: Các lệnh của CLI embra.
---

Chưa cài? Xem [Cài đặt CLI](/cli/cai-dat/). Rồi `embra login`: CLI in một mã và URL, mở URL, nhập mã, bấm approve.

Chạy `embra <lệnh> --help` để xem đủ flag. Thêm `--json` để lấy output dạng JSON.

## Tài khoản và workspace

| Lệnh | Việc |
|---|---|
| `embra login` | Login qua browser, nhận token mang role của bạn |
| `embra login --device` | Ép login qua browser kể cả khi stdin không phải terminal |
| `embra login --agent` | Xin token `agent` cho `embra mcp` |
| `embra login --profile <tên>` | Login vào một profile riêng (mỗi workspace một token, ví dụ workspace của từng khách). Chuyển workspace trên web trước khi approve |
| `embra profile list` / `use <tên>` / `remove <tên>` | Xem, chuyển, xoá profile trên máy. Một lệnh với profile khác: `embra --profile <tên> …` hoặc `EMBRA_PROFILE` |
| `embra login --with-token < token.txt` | Login bằng token có sẵn (CI, không có terminal). Không có terminal mà thiếu cờ này thì CLI báo lỗi ngay |
| `embra logout` | Thu hồi token ở máy chủ rồi xoá khỏi config. Thu hồi không được thì vẫn xoá trên máy và in cảnh báo kèm link console |
| `embra workspace show` | Xem workspace và permission của token |
| `embra workspace rename <tên mới>` | Đổi tên workspace (chỉ owner). ID, địa chỉ app và token giữ nguyên |
| `embra token create --scope <dev\|viewer\|agent\|ci> --name <name> --ttl <ttl>` | Tạo token (in một lần). `--ttl` bắt buộc, tối đa `90d`. Tạo token chỉ làm trên web ([Token](/workspace/phan-quyen/#tạo-token-trên-web)): lệnh bị từ chối với token `embra login` (`HUMAN_REQUIRED`) |
| `embra token list` / `revoke <token_id>` | Liệt kê, thu hồi token |
| `embra members list` | Liệt kê thành viên và lời mời (Owner, Admin). Mời, đổi role, gỡ: làm trên web |
| `embra mcp` | Chạy server MCP qua stdio cho AI agent, dùng token `agent` hoặc token chỉ đọc (`embra login --agent [--read-only]`). Xem [Kết nối agent qua MCP](/huong-dan/mcp/) |
| `embra billing estimate` / `topup` | Ước tính chu kỳ hiện tại; chỉ đường tới trang nạp tiền (nạp trên trình duyệt). Từ CLI 0.1.4 |
| `embra billing cap show` / `set <vnd\|none> --account <ba_…>` | Xem, đặt [trần chi tiêu](/loi/#spend_cap_exceeded). Hạ trần: token nào của owner cũng làm được; nâng hoặc bỏ trần chỉ làm trên web. Từ CLI 0.1.4 |

## Project và environment

| Lệnh | Việc |
|---|---|
| `embra project create <slug>` / `list` | Tạo / liệt kê project |
| `embra env create <project> <slug> --kind <production\|staging>` / `list <project>` | Tạo / liệt kê environment. `--kind` bắt buộc |
| `embra env pause <project>/<env>` / `resume <project>/<env>` | Tạm dừng app (không xoá data, backup giữ nguyên) / chạy lại đúng release đang active, bật cả database nếu đang dừng. Production: chỉ web |
| `embra env auto-sleep <project>/<env> on` / `off` | Bật / tắt [tự ngủ](/huong-dan/tu-ngu/) ở staging, preview |
| `embra github connect` | Connect GitHub |
| `embra source set` | Connect environment với repo + branch qua GitHub App đã cài. Production: chỉ web |
| `embra link <project>/<env>` / `embra unlink` | Gắn thư mục với một environment (ghi `.embra/link.json`, `embra up` cũng ghi) / gỡ |

Bỏ `--env` được khi thư mục (hoặc thư mục cha trong cùng repo) có `.embra/link.json`, hoặc khi đặt `EMBRA_ENV=<project>/<env>`. Thứ tự: `--env` > `EMBRA_ENV` > `link.json`. Lệnh xoá hoặc ghi đè data (`rollback`, `db restore`, `db import`, `db start`/`stop`, `env pause`/`resume`, `export`, `secret unset`, `env delete`) luôn cần `--env` ghi rõ.

## Build và deploy

| Lệnh | Việc |
|---|---|
| `embra up [directory]` | Upload thư mục, build và deploy lên environment `dev` (`--detach`: thoát ngay khi build đã tạo) |
| `embra up --prod` | Tạo plan production từ thư mục local, chờ chủ workspace duyệt trên web, không bao giờ tự duyệt |
| `embra up --database` | Dựng Postgres cho environment trước khi build (chỉ Owner, Developer) |
| `embra build` | Build từ repo đã connect; build xong tự tạo plan deploy |
| `embra deploy` | Tạo plan deploy từ `embra.json` và image pin theo digest |
| `embra approve <op_id> --binding <sha256:…>` | Chỉ in link: approve chỉ làm được trên web console. Token, kể cả token `embra login`, bị từ chối (`HUMAN_REQUIRED`) |
| `embra cancel <op_id>` | Huỷ operation chưa chạy |
| `embra rollback [--to <release_id>]` | Trả code về release trước, hoặc một release cũ hơn. Production: chỉ web. Xem [Rollback](/huong-dan/rollback-va-khoi-phuc/) |
| `embra plan` | Chạy rehearsal migration trên snapshot, không deploy |
| `embra status [op_id]` / `embra wait <op_id>` | Xem status / chờ operation tới trạng thái cuối |
| `embra operation get <op_id>` | Xem status một operation |
| `embra events` | 20 event mới nhất của workspace (`--limit`, `--since <seq>`, `--follow` để theo dõi tiếp) |
| `embra schema` | In JSON Schema của `embra.json` |

`embra.json` chỉ dùng cho `embra deploy`, khi bạn đã có image build sẵn. Deploy từ GitHub và `embra build` đọc `embra.toml` trong repo (xem [Chuẩn bị app](/huong-dan/chuan-bi-app/)).

## Postgres

| Lệnh | Việc |
|---|---|
| `embra db create` | Dựng Postgres riêng cho environment |
| `embra db url --role runtime` | In connection string role runtime (chứa mật khẩu). `--role` bắt buộc, chỉ hỗ trợ `runtime`. Production: chỉ web |
| `embra db verify` | Kiểm tra backup restore được |
| `embra db stop` / `db start` | Dừng database (app phải đang tạm dừng; data và backup giữ nguyên) / bật lại; app vẫn dừng tới `embra env resume` |
| `embra db restore-points` | Khoảng thời gian restore được (PITR) |
| `embra db restore --to <mốc>` | Restore về một mốc thời gian; chờ Owner hoặc Admin approve rồi mới chuyển. `--dry-run`: chỉ kiểm mốc `--to` có trong khoảng restore được, không gửi gì |
| `embra db import --env <project>/<env> <file>` | Import data từ file `pg_dump --data-only` (gzip được). Bảng đích phải trống; production: import chỉ làm trên web, rồi chờ Owner hoặc Admin approve. Xem [Chuyển app có sẵn](/huong-dan/chuyen-app-co-san/) |
| `embra db supabase copy-files --env <project>/<env> --from <url>` | Chép file Storage từ project Supabase cũ. Xem [Chuyển app Supabase](/chuyen-nha/tu-supabase/#dữ-liệu-đang-có) |
| `embra db undo start` / `run` / `fix` … | Đang tắt: lệnh bị từ chối với token `embra login`. Xem [Undo từng dòng](/huong-dan/undo-tung-dong/) |

## Secret, log, metrics, size app

| Lệnh | Việc |
|---|---|
| `embra secret set KEY` | Đặt secret, giá trị đọc từ stdin. Production: chỉ web |
| `embra secret import --file .env` | Đặt nhiều secret từ file `.env` một lần (tất cả hoặc không cái nào; `--dry-run` chỉ in tên). Production: chỉ web |
| `embra secret list` | Liệt kê secret (không hiện giá trị) |
| `embra secret unset KEY --version N` | Revoke một version của secret. Production: chỉ web |
| `embra logs` | Log của app (`--env`) hoặc của một build (`--build <op_id>`). `--source app\|edge\|system`: chỉ một nguồn khi tìm (`app` do app in ra, `edge` là dòng request của edge) |
| `embra metrics` | CPU, RAM, HTTP, Postgres kèm mốc deploy/migration |
| `embra env size <project>/<env> [<size>]` | Xem size app và tài nguyên; thêm size (ví dụ `256MiB`) để đặt size app production, áp dụng ở lần deploy sau |

## Xoá và export

| Lệnh | Việc |
|---|---|
| `embra export --env <project>/<env>` | Export bundle app + data để chạy ở nơi khác (Owner, Admin). Mặc định bucket chỉ có danh sách object; `--include-objects` kèm nội dung object. Chỉ web |
| `embra env delete <project>/<env> --confirm <env-slug>` (thêm `--dry-run` để xem trước) | Xoá environment, không quay lại được (Owner, Admin). Production: chỉ web |
| `embra workspace delete --confirm <workspace-name>` | Xoá cả workspace, không quay lại được (chỉ Owner). Chỉ web |

`embra rollback`, `embra db restore` và `embra env delete` nhận `--dry-run`: CLI chỉ đọc và in việc sẽ làm (`dry_run: true`), không gửi gì. Quyền và migration vẫn do máy chủ kiểm khi chạy thật.

Các lệnh ghi "chỉ web" làm trên web console: token `embra login` và token máy bị từ chối với [`HUMAN_REQUIRED`](/loi/#human_required), CLI in dòng `làm trên web console: <URL>` và exit `10`. Staging và preview vẫn làm bằng CLI. Xem [Thành viên và phân quyền](/workspace/phan-quyen/#việc-cần-người-thật).

## Khác

| Lệnh | Việc |
|---|---|
| `embra version` (hoặc `embra --version`) | In version của embra |
| `embra completion bash\|zsh\|fish\|powershell` | In script shell completion. `--env` và tham số `<project>/<env>` tự gợi ý từ API. `--no-descriptions` bỏ phần mô tả |
| `embra commands` | In mọi lệnh, flag và exit code dạng JSON (cho AI agent) |
| `--field <đường dẫn>` (cờ chung) | Chỉ in một giá trị trong JSON kết quả, ví dụ `--field url`. Xem [Exit code và JSON](/cli/exit-code-va-json/) |
