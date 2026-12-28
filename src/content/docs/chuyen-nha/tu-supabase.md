---
title: Chuyển app Supabase sang Embra
description: Deploy repo có thư mục supabase/ lên Embra cùng Auth, REST, Storage và Realtime; đổi địa chỉ API và key; phần nào của Supabase chưa chạy được.
sidebar:
  order: 4
---

Embra chạy Auth, REST, Storage và Realtime của Supabase ngay cạnh Postgres của environment. App vẫn dùng `supabase-js` như cũ, bạn chỉ đổi địa chỉ API và key.

## Kiểm trước khi chuyển

| Phần của Supabase | Trên Embra |
|---|---|
| Postgres, RLS, function, trigger | Có. File trong `supabase/migrations/` đi qua [migration gate](/huong-dan/database-va-migration/#embra-kiểm-migration-thế-nào) |
| Auth | Email và mật khẩu, 20 nhà cung cấp OAuth (Google, GitHub, Facebook, Apple, Discord…), MFA bằng TOTP |
| Storage | Có. Mỗi file tối đa 32 MB. Ảnh trả về nguyên kích thước, chưa có image transformation |
| Realtime | Có `postgres_changes`, Broadcast, Presence |
| Edge Functions | Chưa có. Repo có `supabase/functions/<tên>/` thì build fail. Chuyển code đó vào server của app rồi xoá thư mục |
| Đăng nhập bằng SMS, passkey, web3, Auth hook, third-party auth | Chưa có. Đang bật trong `config.toml` thì build fail |
| GraphQL, Vault, Studio | Chưa có |
| Extension | Chỉ các [extension này](/huong-dan/database-va-migration/#extension) |
| User và file đang có trên Supabase | Chuyển được, xem [bên dưới](#dữ-liệu-đang-có). Mỗi user đăng nhập lại một lần |

:::note[Lệnh CLI]
CLI v0.1.5 chưa có `embra db supabase`, `embra db supabase copy-files` và `embra logs --service`. Địa chỉ API, key và log xem được trên console. Chép file thì cần bản CLI mới hơn, nên app có file người dùng thì email hello@embra.cloud trước khi chuyển.
:::

Năm service của Supabase dùng khoảng 430 MiB RAM ngay cả khi không ai mở app (đo ngày 28/12/2026), và tính tiền như [RAM của app](/huong-dan/goi-gioi-han-va-hoa-don/#giá): thêm khoảng 109.000đ mỗi tháng.

Workspace phải đang dùng thử hoặc trả tiền theo usage. Preview theo PR và fork database chưa chạy với loại database này.

## Giao cho AI agent

Claude Code, Cursor hay Antigravity làm được phần soát và sửa repo. Mở repo rồi dán:

```text
Chuyển app này từ Supabase Cloud sang Embra theo https://docs.embra.cloud/chuyen-nha/tu-supabase.md.
Làm trên nhánh mới `chuyen-embra`, không push vào main, không đổi gì trên project Supabase đang chạy.
1. Đối chiếu app với bảng "Kiểm trước khi chuyển". App dùng phần chưa có thì liệt kê kèm file:dòng, đừng tự viết lại.
2. Kiểm supabase/migrations/ có đủ để dựng lại mọi bảng, policy, function không. Thiếu thì báo tôi.
3. Làm mục "Sửa repo" và "Tạo secret cho Auth". Chỉ liệt kê tên secret, không ghi giá trị.
4. Chạy build và test, rồi tóm tắt đã sửa gì và còn vướng gì.
Dừng ở đó. Lấy key, nhập dữ liệu và đổi domain tôi tự làm.
```

Bạn chạy thêm câu này trong **SQL Editor** của Supabase để biết phải chuyển bao nhiêu. Câu này chỉ đọc:

```sql
select 'database' as muc, pg_size_pretty(pg_database_size(current_database())) as gia_tri
union all select 'user', count(*)::text from auth.users
union all select 'login: ' || provider, count(*)::text from auth.identities group by provider
union all select 'file: ' || bucket_id, count(*) || ', ' || coalesce(pg_size_pretty(sum((metadata->>'size')::bigint)), '0') from storage.objects group by bucket_id
union all select 'file > 32 MB', count(*)::text from storage.objects where (metadata->>'size')::bigint > 33554432
union all select 'extension', string_agg(extname, ', ' order by extname) from pg_extension;
```

## Sửa repo

1. Thêm vào `embra.toml`:

   ```toml
   [deploy]
   database = "supabase"
   ```

   Thiếu dòng này thì Embra không dựng Supabase, kể cả khi repo có thư mục `supabase/`. Nhiều app vẫn dùng project ở Supabase Cloud, nên Embra không tự đoán.

2. Giữ nguyên `supabase/migrations/` và `supabase/config.toml`. Embra đọc migration từ đó, bạn không cần chép sang `migrations/`. `supabase/seed.sql` không chạy.

3. Tìm chỗ code ghi thẳng `https://….supabase.co` hoặc anon key, rồi đổi sang đọc env var:

   ```js
   createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
   ```

   Embra đặt sẵn các biến này lúc build và lúc chạy, nên bạn không phải tạo secret cho chúng.

| Biến Embra đặt sẵn | Lúc build | Lúc chạy |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_PUBLISHABLE_KEY` | Có | Có |
| Ba tên trên với tiền tố `VITE_`, `NEXT_PUBLIC_`, `PUBLIC_`, `NUXT_PUBLIC_`, `REACT_APP_` | Có | Có |
| `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL` | Không | Có |

:::caution[Bỏ giá trị của project cũ]
Biến bạn tự đặt được giữ nguyên. Nếu Secrets hoặc `[build] env` còn `VITE_SUPABASE_URL` của project cũ thì app vẫn gọi về project đó.
:::

<details>
<summary>App build bằng Dockerfile</summary>

Biến lúc build chỉ vào được lệnh `RUN` khi bạn khai `ARG` trước lệnh build:

```dockerfile
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
RUN npm run build
```

</details>

## Tạo secret cho Auth

Mật khẩu SMTP, client secret của Google và captcha secret không được ghi thẳng trong `config.toml`. Viết `env(TÊN)`, rồi tạo secret cùng tên ở **Cài đặt → Secrets**:

```toml
[auth.external.google]
enabled = true
client_id = "1234.apps.googleusercontent.com"
secret = "env(GOOGLE_SECRET)"
```

Thiếu secret nào thì build fail và nêu đúng tên secret đó. Embra không đọc file `.env` trong repo.

App gửi mail xác nhận (`enable_confirmations = true`) thì phải khai `[auth.email.smtp]`, vì Embra không có server mail dùng chung như Supabase Cloud. Chưa có SMTP thì mail quên mật khẩu cũng không gửi được.

## Deploy

1. Tạo app theo [Deploy từ GitHub](/huong-dan/deploy-tu-github/). Lần build đầu, Embra tạo luôn Postgres và năm service của Supabase.
2. Đọc plan rồi approve. Migration của Supabase thường có function và trigger, nên environment nào cũng cần Owner hoặc Admin approve.
3. Mở **Kiến trúc**, bấm ô **supabase**. Cả năm service hiện **"Đang chạy"** là xong.
4. Lấy **"Địa chỉ API"** ở đó. Có đăng nhập Google hay nhà cung cấp khác thì thêm địa chỉ này vào danh sách redirect URI ở phía họ:

   ```txt
   https://<địa-chỉ-api>/auth/v1/callback
   ```

5. Thử một vòng trên app: đăng ký, đăng nhập, upload một file, rồi mở hai tab để xem Realtime.

App điện thoại và máy dev không nhận biến của Embra, nên bạn chép **"Địa chỉ API"** và **"Anon key"** vào config của chúng. Dùng CLI thì lấy bằng lệnh này:

```sh
embra db supabase --env <project>/<env>
```

**"Service role key"** bỏ qua RLS, chỉ dùng ở server. Của production thì chỉ xem được trên console.

## Dữ liệu đang có

Deploy xong là bạn có database trống với đủ bảng. Tài khoản, dữ liệu và file chuyển sang sau, theo thứ tự dưới đây. Làm thử một lượt trên staging trước, vì lượt đó cho bạn biết app phải ngừng ghi bao lâu.

1. Chép file, app cũ vẫn chạy bình thường. File đi qua máy bạn, key của project cũ không gửi cho Embra:

   ```sh
   export SUPABASE_SERVICE_ROLE_KEY="<service_role key của project cũ>"
   export EMBRA_SERVICE_ROLE_KEY="<Service role key trên console Embra>"
   embra db supabase copy-files --env <project>/<env> --from https://<ref>.supabase.co
   ```

   Lệnh tạo bucket còn thiếu và giữ nguyên bucket đã có. File trên 32 MB không chép được, lệnh liệt kê ra.

2. Dừng ghi ở app cũ (bật trang bảo trì). Chạy lại lệnh ở bước 1, lần này nó chỉ chép file mới hoặc vừa đổi.
3. Lấy connection string của project cũ ở nút **Connect** trên Supabase (chọn **Session pooler** nếu mạng của bạn không có IPv6), rồi dump dữ liệu, tài khoản và danh sách chủ file:

   ```sh
   pg_dump --data-only --no-owner --no-acl \
     -t 'public.*' -t auth.users -t auth.identities -t auth.mfa_factors -t storage.objects \
     -d "<DATABASE_URL>" | gzip > data.sql.gz
   ```

4. Trên environment mới, xoá các tài khoản đã đăng ký thử. `auth.users` còn dòng nào thì Embra từ chối nhập.
5. Nhập file như [các bước này](/huong-dan/chuyen-app-co-san/#nhập-dữ-liệu-postgres). Production cần Owner hoặc Admin approve.
6. Đăng nhập bằng một tài khoản cũ, mở một file của tài khoản đó, rồi mới đổi domain.

User đăng nhập lại một lần, vẫn bằng email và mật khẩu cũ. User ID giữ nguyên. Ai đã bật TOTP thì dùng tiếp mã trong app cũ.

Nhập lỗi giữa chừng thì Embra xoá các tài khoản vừa nhập, bạn sửa file rồi nhập lại. Giữ project Supabase cũ tới khi app mới chạy ổn.

## Lỗi hay gặp

| Bạn thấy | Cách sửa |
|---|---|
| `repo có Edge Functions trong supabase/functions` | Chuyển code vào server của app, xoá thư mục `supabase/functions/` |
| `supabase/config.toml: … đang bật nhưng Embra chưa hỗ trợ` | Tắt mục đó trong `config.toml` |
| `supabase/config.toml dùng env() với secret chưa có trên environment` | Tạo secret có tên trong câu lỗi rồi build lại |
| `auth.email.enable_confirmations đang bật nhưng chưa có [auth.email.smtp]` | Khai SMTP, hoặc đặt `enable_confirmations = false` |
| Đăng nhập Google hay nhà cung cấp khác không được | Mở ô **supabase** ở **Kiến trúc**, bấm **"Logs"** cạnh Auth (hoặc `embra logs --env <project>/<env> --service auth`). Thường là redirect URI chưa khớp |
| Quên mật khẩu không thấy mail | Chưa khai `[auth.email.smtp]` |
| Upload file báo `AccessDenied` | Bucket hết dung lượng. Xem ô **Bucket** ở **Kiến trúc** |
| App vẫn hiện dữ liệu của project cũ | Tìm địa chỉ `supabase.co` còn trong code, Secrets và `[build] env` |
| Migration bị từ chối với [`MIGRATION_UNSUPPORTED`](/loi/#migration_unsupported) | Hay gặp là `CREATE PUBLICATION` (Embra có sẵn `supabase_realtime`), `GRANT … TO PUBLIC` và extension chưa có. Xoá hoặc sửa câu đó |

Mục trong `config.toml` không có tác dụng trên Embra thì được liệt kê trong build log, build vẫn chạy tiếp.

## Xem thêm

- [Chuyển app có sẵn sang Embra](/huong-dan/chuyen-app-co-san/)
- [Database và migration](/huong-dan/database-va-migration/)
- [Secret](/huong-dan/secret/)
