---
title: Thành viên và phân quyền
description: Role trong workspace, kênh nào (web, CLI, token máy, app OAuth) làm được gì, production chỉ web, công tắc cho agent tự deploy, token và lời mời.
sidebar:
  order: 1
---

Mỗi người trong workspace có một **role**. Ngoài người còn có **token** cho CLI, AI agent và CI, và **ứng dụng kết nối qua OAuth** (Claude.ai…). Role, lời mời và lịch sử hoạt động có ở **mọi gói**.

Ba nguyên tắc:

- **Mặc định, production cần Owner hoặc Admin approve.** Owner có thể cho một environment tự deploy khi chỉ đổi code: xem [Cho agent tự deploy code](#cho-agent-tự-deploy-code).
- **Việc không quay lại được chỉ làm trên web console.** Token CLI, token máy và app kết nối không làm được, kể cả khi mang quyền owner.
- **Token luôn có hạn, và không bao giờ mạnh hơn người tạo ra nó.**

## Vai trò

| Role | Dành cho | Tóm tắt |
|---|---|---|
| **Owner** | Chủ doanh nghiệp | Toàn quyền, gồm chọn gói, thanh toán, xoá workspace. Workspace luôn có ít nhất một owner |
| **Admin** | Người phụ trách kỹ thuật phía khách | Approve production, quản lý thành viên, xoá environment, export. Không thanh toán, không xoá workspace |
| **Developer** (`dev`) | Developer, agency | Build, deploy staging, tạo plan production chờ approve, quản lý secret, domain, database. Không approve production |
| **Viewer** | Người cần theo dõi | Chỉ xem trạng thái, hoạt động, log, metrics. Không thấy secret hay URL database |

| Token máy | Dùng cho | Tóm tắt |
|---|---|---|
| **Agent** (`agent`) | AI agent qua `embra mcp` | Đọc, build, deploy staging, tạo plan production. **Không bao giờ** approve, xoá, export hay đọc URL database |
| **CI** (`ci`) | Pipeline CI | Đọc và chạy rehearsal migration. Không build, không deploy |

Trong CLI và API, role Developer tên là `dev`.

## Bảng quyền

✓ = được làm. Cột **Kênh**: để trống = kênh nào cũng được, theo role; *Chỉ web* = chỉ trên console, khi đã đăng nhập trong 12 giờ; *Production: chỉ web* = trên staging và preview token vẫn làm được, trên production thì không. Xem [Việc cần người thật](#việc-cần-người-thật).

<div class="matrix">

| Việc | Owner | Admin | Dev | Viewer | Agent | CI | Kênh |
|---|:-:|:-:|:-:|:-:|:-:|:-:|---|
| Xem workspace, project, environment, operation, hoạt động | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Xem log và metrics | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |
| Xem **tên** secret (không bao giờ thấy giá trị) | ✓ | ✓ | ✓ | | ✓ | | |
| Đặt, thu hồi secret | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Xem URL database (có mật khẩu) | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Tạo project, environment, database, bucket | ✓ | ✓ | ✓ | | | | Staging tính tiền: chỉ Owner, chỉ web |
| Nối hoặc đổi repo GitHub của environment | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Build, upload thư mục (`embra up`) | ✓ | ✓ | ✓ | | ✓ | | |
| Rehearsal migration | ✓ | ✓ | ✓ | | ✓ | ✓ | |
| Tạo plan deploy | ✓ | ✓ | ✓ | | ✓ | | |
| **Duyệt deploy production** | ✓ | ✓ | | | | | Chỉ web |
| **Duyệt chuyển sang database đã restore** | ✓ | ✓ | | | | | Chỉ web |
| Đề xuất restore về một thời điểm | ✓ | ✓ | ✓ | | | | |
| Kiểm chứng backup | ✓ | ✓ | ✓ | | ✓ | | |
| Huỷ operation chưa chạy | ✓ | ✓ | ✓ | | | | |
| Rollback code về release trước | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Rollback kèm chuyển về database cũ | ✓ | ✓ | | | | | Chỉ web |
| Tạm dừng, chạy lại environment | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Thêm, xác minh, xoá domain | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Import data từ file dump | ✓ | ✓ | ✓ | | | | Production: chỉ web |
| Xoá environment staging hoặc preview | ✓ | ✓ | | | | | |
| **Xoá environment production** | ✓ | ✓ | | | | | Chỉ web |
| **Export app và dữ liệu** | ✓ | ✓ | | | | | Chỉ web |
| **Xoá workspace** | ✓ | | | | | | Chỉ web |
| Xem billing | ✓ | ✓ | | | | | |
| **Chọn gói, thanh toán** | ✓ | | | | | | Chỉ web |
| Xem thành viên và lời mời | ✓ | ✓ | | | | | |
| **Mời, đổi vai trò, gỡ thành viên** | ✓ | ✓ ¹ | | | | | Chỉ web |
| **Tạo token** | ✓ | ✓ | ✓ ² | | | | Chỉ web: [xem Token](#token) |
| Xem, thu hồi token | ✓ tất cả | ✓ ³ | của mình | | | | |
| **Duyệt đăng nhập CLI** (`embra login`) | ✓ | ✓ | ✓ | ✓ ⁴ | | | Chỉ web |
| **Kết nối, thu hồi ứng dụng** (OAuth) | ✓ tất cả | ✓ tất cả | của mình | của mình ⁵ | | | Chỉ web |
| **Bật tự deploy cho environment production** (cả hai công tắc) | ✓ | | | | | | Chỉ web |

</div>

1. Admin chỉ mời hoặc gán role Developer và Viewer. Admin đổi role hoặc gỡ được Developer, Viewer và admin khác, nhưng không động được tới owner.
2. Không tạo được token mạnh hơn role của mình. Developer tạo được token `dev`, `viewer`, `agent`, `ci`.
3. Admin thấy và thu hồi được mọi token, trừ token của owner.
4. Viewer approve `embra login` thì nhận token viewer. Viewer không cấp được token agent.
5. Viewer chỉ cấp được quyền **Đọc** cho app.

## Production luôn cần duyệt

| Việc | Quy tắc |
|---|---|
| Deploy production | **Mặc định mọi plan chờ Owner hoặc Admin approve, kể cả không có migration.** Plan chờ có hạn (mặc định 24 giờ), quá hạn phải tạo plan mới. Ngoại lệ do owner bật: [Cho agent tự deploy code](#cho-agent-tự-deploy-code) |
| Deploy staging, preview | Chạy ngay, trừ khi migration thuộc loại cần người xem: khi đó plan cũng chờ approve |
| Plan tạo qua token (CLI, token máy, app kết nối) | **Luôn chờ approve**, lý do ghi **Đề xuất qua token**, **AI agent đề xuất** (token `agent`, app kết nối có quyền ghi) hoặc **Token máy**. Chỉ đi thẳng được khi owner bật công tắc tự deploy cho agent và plan đủ điều kiện |
| Developer, AI agent | **Tạo** được plan production, không bao giờ **approve** được |
| Restore về một thời điểm | Hai bước: Developer trở lên đề xuất → Embra restore ra database mới → Owner hoặc Admin xem rồi approve mới chuyển sang |
| Rollback code | **Không cần approve**, vì chỉ chạy lại code đã được approve và từng chạy ở environment đó. Production thì chỉ làm trên web. Embra từ chối nếu không an toàn (migration đã đi tiếp, secret đã bị thu hồi) |
| Rollback kèm chuyển về database cũ (sau một lần restore) | Mất data ghi từ lúc chuyển, nên chỉ Owner và Admin làm được |

## Việc cần người thật

Việc ghi **Chỉ web** hoặc **Production: chỉ web** chỉ được chấp nhận khi bạn đang đăng nhập trên console bằng GitHub hoặc Google **trong vòng 12 giờ**. Session web sống 7 ngày, nhưng lần login đã quá 12 giờ thì Embra bắt login lại rồi mới cho làm ([`REAUTH_REQUIRED`](/loi/#reauth_required)).

Bốn kênh vào Embra, và việc mỗi kênh làm được:

| Việc | Web console | CLI `embra login` | Token máy | App OAuth |
|---|:-:|:-:|:-:|:-:|
| Xem trạng thái, log, metrics | ✓ | ✓ | ✓ | ✓ (**Đọc**) |
| Build, deploy `dev`, staging, preview | ✓ | ✓ | ✓ (`agent`) | Build từ repo đã nối (**Build**); không upload thư mục |
| Tạo plan production (chờ duyệt) | ✓ | ✓ | ✓ (`agent`) | ✓ (**Deploy**) |
| **Approve** plan production | ✓ Owner, Admin | | | |
| Plan production tự chạy không chờ duyệt | ✓ nếu bật **Tự deploy khi chỉ đổi code** | Chỉ khi owner bật **Cho agent tự deploy code** | Chỉ khi owner bật **Cho agent tự deploy code** | Cần thêm quyền **Tự deploy lên production** |
| Đổi production trực tiếp: secret, domain, pause, rollback, import data, đổi repo, xoá environment, URL database | ✓ theo role | | | |
| Export, xoá workspace, tạo token, chọn gói, mua | ✓ theo role | | | |
| Bật hai công tắc tự deploy | ✓ Owner | | | |
| Kết nối, thu hồi ứng dụng | ✓ | | | |

Ô trống = bị từ chối. Staging, preview và fork vẫn làm được bằng token theo role.

- **Token `embra login` là token của bạn, nhưng process nào trên máy bạn cũng đọc được**, kể cả AI agent. Vì vậy từ 09/12/2026 Embra chặn nó ở mọi việc trong bảng trên giống token máy. Owner hoặc Admin chạy việc bị chặn bằng token này nhận [`HUMAN_REQUIRED`](/loi/#human_required) và CLI in thêm dòng `làm trên web console: <URL>`; Developer nhận `FORBIDDEN_SCOPE` vì role không đủ. Xem [Agent chạy CLI trong terminal của bạn](/huong-dan/ai-agent/#agent-chạy-cli-trong-terminal-của-bạn).
- **Token máy** gồm token `embra login --agent` (scope `agent`), token tạo bằng `embra token create` và token cài đặt ban đầu. Token `ci` và `agent` tạo trên web ([Token](#token)). Token máy bị lộ trong file hay log CI cũng không approve, xoá production hay export data được.
- **App OAuth** chỉ gọi được một danh sách thao tác cố định (đọc, build, plan, rehearsal, fork). Thao tác ngoài danh sách bị từ chối: [Kết nối Claude.ai, Claude Code, Cursor… qua MCP remote](/huong-dan/ket-noi-app/).

## Cho agent tự deploy code

Owner bật được cho từng environment production để plan qua token hoặc app tự chạy khi chỉ đổi code từ nhánh git đang theo dõi. Mặc định tắt. Điều kiện, lý do chờ và ví dụ: [Cho agent tự deploy code](/huong-dan/agent-tu-deploy/).

## Token

| Cách tạo | Loại | Role | Thời hạn |
|---|---|---|---|
| `embra login` | Token người | Đúng role của bạn | Mặc định 30 ngày |
| `embra login --agent` | Token máy | `agent`, cho `embra mcp` | Mặc định 7 ngày |
| `embra token create --scope … --name … --ttl …` | Token máy | `dev`, `viewer`, `agent` hoặc `ci` | **Bắt buộc ghi**, từ 1 phút tới 90 ngày. Chỉ chạy được với token ngoài `embra login` (ví dụ token tạo trên web); token `embra login` bị `HUMAN_REQUIRED` |
| Kết nối app OAuth | Token app | Không vượt role của người cấp | Access token 1 giờ, refresh token 30 ngày; kết nối sống tới khi bạn thu hồi: [Kết nối app](/huong-dan/ket-noi-app/) |

- **Mọi token đều có hạn.** Không tạo được token owner hay admin qua API hay CLI.
- **Token không bao giờ mạnh hơn người tạo.** Mỗi request, Embra tính lại quyền theo role *hiện tại* của người tạo:

  | Người tạo bị | Token của họ |
  |---|---|
  | Hạ admin xuống developer | Chỉ còn quyền developer từ request tiếp theo |
  | Hạ xuống viewer | Token `agent` và `ci` họ tạo **ngừng hoạt động** |
  | Gỡ khỏi workspace | **Mọi** session và token họ tạo bị thu hồi ngay, kể cả token CI đang dùng trong pipeline |

- Tạo token chỉ làm trên web. `embra token create` bị từ chối với token `embra login` (`HUMAN_REQUIRED`), nên CLI của bạn không tự tạo token được. `embra login --agent` vẫn cấp token scope `agent`.
- `embra token list`: xem loại token, người tạo, lần dùng gần nhất, hạn. `embra token revoke <id>`: thu hồi.
- `embra logout` thu hồi token đang dùng ở máy chủ rồi mới xoá khỏi máy. Nếu thu hồi không được, CLI vẫn xoá token trên máy và in cảnh báo kèm link console để bạn thu hồi tay.
- Trên web: **Cài đặt → "Token & thiết bị"** liệt kê token còn hiệu lực (loại, vai trò, hạn, lần dùng gần nhất) và có nút **"Thu hồi"**. Owner và Admin thấy mọi token, vai trò khác chỉ thấy token của mình. Owner thu hồi được mọi token; Admin thu hồi được mọi token trừ token của Owner (dòng đó ghi **"Chỉ owner"**); vai trò khác chỉ thu hồi token của mình. Nút **Tạo token** ở cùng trang: xem [Tạo token trên web](#tạo-token-trên-web).

### Tạo token trên web

Owner, Admin và Developer tạo được token; Viewer không thấy nút.

1. Vào **Cài đặt → "Token & thiết bị"**, bấm **Tạo token**.
2. Nhập **Tên** (tối đa 64 ký tự), chọn **Vai trò** và **Hạn** (7, 30 hoặc 90 ngày, mặc định 30), bấm **Tạo**.
3. Bấm **Sao chép** và lưu token vào nơi cất secret (ví dụ GitHub repository secret). **Token chỉ hiện một lần**: đóng hộp thoại bằng **Xong** là không xem lại được, mất thì tạo token mới.
4. Token hiện trong danh sách; bấm **Thu hồi** khi không dùng nữa.

Cần phiên web đăng nhập trong 12 giờ gần nhất; quá hạn thì bị [`REAUTH_REQUIRED`](/loi/#reauth_required), đăng nhập lại rồi tạo lại.

| Chọn **Vai trò** | Dùng cho | Người tạo cần |
|---|---|---|
| **CI** | Job CI chỉ chạy rehearsal migration (`embra plan`) | Developer trở lên |
| **AI agent** | Job hay agent cần build và deploy (`embra build`, `embra deploy`). Plan production vẫn chờ bạn approve, trừ khi owner bật [tự deploy](/huong-dan/agent-tu-deploy/) | Developer trở lên |
| **Developer**, **Viewer** | Script chạy với quyền của role đó | Role của bạn bằng hoặc cao hơn role chọn |

Token `ci` không build và không tạo plan được. Ví dụ job CI: [Ví dụ CI](/cli/exit-code-va-json/#ví-dụ-ci).

## Mời thành viên

Mời trên web ở **Cài đặt → Thành viên**. `embra members list` chỉ để xem danh sách.

| Quy tắc | Chi tiết |
|---|---|
| Ai mời ai | Owner mời được Admin, Developer, Viewer. Admin mời được Developer, Viewer |
| Owner thứ hai | **Không mời thẳng làm owner.** Mời làm Admin, rồi một owner nâng lên |
| Hạn lời mời | **14 ngày**. Mời lại cùng email thì lời mời cũ được làm mới |
| Nhận bằng GitHub | Email **chính** đã verify của account GitHub phải trùng email được mời. Email phụ không dùng được |
| Nhận bằng Google | Account Google phải có email đã verify, và email đó chưa gắn với account Embra khác |
| Owner cuối cùng | Workspace luôn còn ít nhất một owner. Gỡ hoặc hạ owner cuối cùng bị từ chối (`LAST_OWNER`) |
| Người đã bị gỡ | Không tự tạo được workspace dùng thử mới, cần owner mời lại |

**Đã có workspace riêng vẫn nhận lời mời được** (ví dụ workspace dùng thử, hoặc người của agency làm cho nhiều khách). Lời mời được nhận ở **lần login sau**, bằng đúng email được mời. Người đang login thấy dòng "Lời mời vào …: đăng xuất rồi đăng nhập lại để nhận" trong menu **Workspace**. Nhận xong thì đổi qua lại giữa các workspace ở menu đó.

## Agency làm cho doanh nghiệp

Nên chia như sau: **chủ doanh nghiệp là Owner, agency là Developer.** Agency deploy staging và chuẩn bị plan production, còn chủ doanh nghiệp (hoặc Admin bên khách) approve production, vì Developer không approve được.

Agency là người tạo workspace thì bàn giao như sau:

1. Agency mời chủ doanh nghiệp làm **Admin**.
2. Chủ doanh nghiệp login. Agency (đang là owner) nâng chủ doanh nghiệp lên **Owner**.
3. Chủ doanh nghiệp hạ agency xuống **Developer**, hoặc gỡ hẳn khi hết hợp đồng.

:::caution[Kiểm token CI và agent trước bước 3]
Token gắn với người tạo, nên khi gỡ agency thì mọi token agency tạo ngừng hoạt động ngay; hạ agency xuống Viewer thì token `agent` và `ci` của họ cũng ngừng. Nếu pipeline cần chạy tiếp, người ở lại tạo token mới trước.
:::

## Lịch sử hoạt động

Mục **Hoạt động** hiện **tên người** kèm role (ví dụ "lan (Developer)"). Được ghi lại: mời, nhận lời mời, thu hồi lời mời, đổi role, gỡ thành viên, tạo và thu hồi token.

## Đội Embra

- Token do đội Embra tạo luôn có hạn và luôn kèm lý do. Bạn thấy dòng "Đội Embra đã tạo token để truy cập workspace. Lý do: …" trong Hoạt động.
- Đội Embra xem log, metrics, build log, URL database hoặc bản export của bạn thì Hoạt động ghi lại kèm lý do. Các lần xem liên tiếp gộp làm một dòng.
- Khi hỗ trợ theo yêu cầu của bạn, đội Embra có thể tạo token người ngắn hạn để **approve thay bạn** (ví dụ một plan production). Token này cũng hiện trong Hoạt động kèm lý do.
- Owner thu hồi được token của đội Embra bất cứ lúc nào bằng `embra token revoke`. Token mang quyền owner gắn với owner, nên Admin không thu hồi được loại này.

## Chưa có

- **Chưa phân quyền theo environment.** Developer vẫn đặt secret và domain, xem URL database, tạm dừng và rollback code trên production. Chỉ có approve deploy là bị khoá.
- **Token CLI và token máy chưa gắn riêng được một project hay environment**, chúng có hiệu lực trên cả workspace. Chỉ app kết nối qua OAuth ghim được một project.
- **Chưa có approve hai người.** Admin tự tạo plan production thì tự approve được.
- **Chưa có role "Khách: xem và duyệt".**
- Chưa có SSO.

## Mã lỗi liên quan

| Mã | Nghĩa | Làm gì |
|---|---|---|
| `FORBIDDEN_SCOPE` | Role hoặc token không có quyền làm việc này | Nhờ Owner hoặc Admin |
| `HUMAN_REQUIRED` | Việc chỉ làm trên web console, mà bạn đang dùng token `embra login` của Owner hoặc Admin, hoặc token máy mang quyền người | Làm trên web console, CLI in link |
| `REAUTH_REQUIRED` | Lần login web đã quá 12 giờ | Đăng nhập lại trên web |
| `FORBIDDEN_SCOPE` (app kết nối) | App không có quyền cho thao tác này | Kết nối lại và tích quyền, hoặc làm trên web |
| `LAST_OWNER` | Thay đổi này làm workspace không còn owner | Nâng người khác lên owner trước |
